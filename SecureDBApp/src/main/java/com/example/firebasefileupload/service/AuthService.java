package com.example.firebasefileupload.service;

import com.example.firebasefileupload.dto.AuthResponse;
import com.example.firebasefileupload.dto.LoginRequest;
import com.example.firebasefileupload.dto.RegisterRequest;
import com.example.firebasefileupload.model.User;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutionException;

@Service
public class AuthService {

    @Autowired
    private FirebaseAuth firebaseAuth;

    @Autowired
    private Firestore firestore;

    @Autowired
    private EncryptionService encryptionService;

    public AuthResponse registerUser(RegisterRequest request) throws FirebaseAuthException, ExecutionException, InterruptedException {
        if (!isValidEmail(request.getEmail())) {
            throw new RuntimeException("Invalid email format");
        }

        if (!isValidPassword(request.getPassword())) {
            throw new RuntimeException("Password must be at least 6 characters long");
        }

        if (isUserAlreadyRegistered(request.getEmail())) {
            throw new RuntimeException("User with email '" + request.getEmail() + "' is already registered. Please use login instead.");
        }

        String userId = UUID.randomUUID().toString();
        
        EncryptionService.EncryptedUserData encryptedData;
        try {
            encryptedData = encryptionService.encryptUserData(
                request.getEmail(), 
                request.getDisplayName(), 
                request.getPassword(), 
                userId
            );
        } catch (Exception e) {
            throw new RuntimeException("Failed to encrypt user data", e);
        }
        
        Map<String, Object> userDoc = new HashMap<>();
        userDoc.put("created", true);
        userDoc.put("createdAt", LocalDateTime.now().toString());
        firestore.collection("users").document(userId).set(userDoc).get();
        
        Map<String, Object> profileData = new HashMap<>();
        profileData.put("email", encryptedData.getEncryptedEmail());
        profileData.put("displayName", encryptedData.getEncryptedName());
        profileData.put("createdAt", LocalDateTime.now().toString());
        profileData.put("lastLoginAt", LocalDateTime.now().toString());
        
        firestore.collection("users").document(userId)
                .collection("profile").document("info")
                .set(profileData).get();
        
        Map<String, Object> securityData = new HashMap<>();
        securityData.put("passwordHash", encryptedData.getEncryptedPassword());
        securityData.put("hashDigest", encryptedData.getHashDigest());
        
        firestore.collection("users").document(userId)
                .collection("security").document("auth")
                .set(securityData).get();

        String customToken = firebaseAuth.createCustomToken(userId);
        
        return new AuthResponse(customToken, userId, request.getEmail(), 
                               request.getDisplayName(), "User registered successfully");
    }

    public AuthResponse loginUser(LoginRequest request) throws ExecutionException, InterruptedException, FirebaseAuthException {
        if (!isValidEmail(request.getEmail())) {
            throw new RuntimeException("Invalid email format");
        }

        List<QueryDocumentSnapshot> allUsers = firestore.collection("users").get().get().getDocuments();
        
        for (QueryDocumentSnapshot userDoc : allUsers) {
            try {
                DocumentSnapshot securityDoc = firestore.collection("users").document(userDoc.getId())
                        .collection("security").document("auth").get().get();
                if (securityDoc.exists()) {
                    String storedHashDigest = securityDoc.getString("hashDigest");
                    if (storedHashDigest != null && encryptionService.verifyLogin(request.getEmail(), request.getPassword(), storedHashDigest)) {
                        String userId = userDoc.getId();
                        DocumentSnapshot profileDoc = firestore.collection("users").document(userId)
                                .collection("profile").document("info").get().get();
                        
                        if (profileDoc.exists()) {
                            String encryptedEmail = profileDoc.getString("email");
                            String encryptedDisplayName = profileDoc.getString("displayName");
                            
                            EncryptionService.DecryptedUserData decryptedData = encryptionService.decryptUserData(
                                encryptedEmail, 
                                encryptedDisplayName, 
                                userId
                            );

                            Map<String, Object> updates = new HashMap<>();
                            updates.put("lastLoginAt", LocalDateTime.now().toString());
                            firestore.collection("users").document(userId)
                                    .collection("profile").document("info")
                                    .update(updates).get();

                            String customToken = firebaseAuth.createCustomToken(userId);
                            return new AuthResponse(customToken, userId, decryptedData.getEmail(), 
                                                  decryptedData.getDisplayName(), "Login successful");
                        }
                    }
                }
            } catch (Exception e) {
                continue;
            }
        }

        throw new RuntimeException("User not found or invalid credentials");
    }

    public FirebaseToken verifyToken(String idToken) throws FirebaseAuthException {
        return firebaseAuth.verifyIdToken(idToken);
    }

    private boolean isValidEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            return false;
        }
        String emailRegex = "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$";
        return email.matches(emailRegex);
    }

    private boolean isValidPassword(String password) {
        return password != null && password.length() >= 6;
    }

    private boolean isUserAlreadyRegistered(String email) throws ExecutionException, InterruptedException {
        try {
            List<QueryDocumentSnapshot> allUsers = firestore.collection("users").get().get().getDocuments();
            
            for (QueryDocumentSnapshot userDoc : allUsers) {
                try {
                    DocumentSnapshot profileDoc = firestore.collection("users").document(userDoc.getId())
                            .collection("profile").document("info").get().get();
                    
                    if (profileDoc.exists()) {
                        String encryptedEmail = profileDoc.getString("email");
                        if (encryptedEmail != null) {
                            EncryptionService.DecryptedUserData decryptedData = encryptionService.decryptUserData(
                                encryptedEmail, "", userDoc.getId()
                            );
                            
                            if (email.equalsIgnoreCase(decryptedData.getEmail().trim())) {
                                return true;
                            }
                        }
                    }
                } catch (Exception e) {
                    continue;
                }
            }
            
            return false;
            
        } catch (Exception e) {
            throw new RuntimeException("Unable to verify user existence. Please try again.");
        }
    }

    public User getUserById(String userId) throws ExecutionException, InterruptedException, FirebaseAuthException {
        DocumentSnapshot profileDoc = firestore.collection("users").document(userId)
                .collection("profile").document("info").get().get();
        
        if (!profileDoc.exists()) {
            return null;
        }

        String encryptedEmail = profileDoc.getString("email");
        String encryptedDisplayName = profileDoc.getString("displayName");
        
        try {
            EncryptionService.DecryptedUserData decryptedData = encryptionService.decryptUserData(
                encryptedEmail, 
                encryptedDisplayName, 
                userId
            );

            User user = new User();
            user.setUid(userId);
            user.setEmail(decryptedData.getEmail());
            user.setDisplayName(decryptedData.getDisplayName());
            
            String createdAtStr = profileDoc.getString("createdAt");
            String lastLoginAtStr = profileDoc.getString("lastLoginAt");
            
            if (createdAtStr != null) {
                user.setCreatedAt(LocalDateTime.parse(createdAtStr));
            }
            if (lastLoginAtStr != null) {
                user.setLastLoginAt(LocalDateTime.parse(lastLoginAtStr));
            }

            return user;
        } catch (Exception e) {
            throw new RuntimeException("Failed to decrypt user data", e);
        }
    }
}