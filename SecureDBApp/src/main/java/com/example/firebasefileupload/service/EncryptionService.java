package com.example.firebasefileupload.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class EncryptionService {

    @Value("${app.encryption.master-key}")
    private String masterKeyString;

    @Value("${app.encryption.user-key-salt}")
    private String userKeySalt;

    private static final String AES_ALGORITHM = "AES";
    private static final String AES_TRANSFORMATION = "AES/ECB/PKCS5Padding";
    private static final String HASH_ALGORITHM = "SHA-256";

    // Layer 1: Encrypt with user-specific key
    public String encryptLayer1(String data, String userKey) throws Exception {
        SecretKey key = generateKeyFromString(userKey);
        return encrypt(data, key);
    }

    public String decryptLayer1(String encryptedData, String userKey) throws Exception {
        SecretKey key = generateKeyFromString(userKey);
        return decrypt(encryptedData, key);
    }

    // Layer 2: Encrypt with master key
    public String encryptLayer2(String data) throws Exception {
        SecretKey masterKey = generateKeyFromString(masterKeyString);
        return encrypt(data, masterKey);
    }

    public String decryptLayer2(String encryptedData) throws Exception {
        SecretKey masterKey = generateKeyFromString(masterKeyString);
        return decrypt(encryptedData, masterKey);
    }

    // Layer 3: Hash email and password
    public String hashLayer3(String email, String password) throws Exception {
        String combined = email + ":" + password;
        MessageDigest digest = MessageDigest.getInstance(HASH_ALGORITHM);
        byte[] hashBytes = digest.digest(combined.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(hashBytes);
    }

    // Generate user-specific key from user ID with salt
    public String generateUserKey(String userId) throws Exception {
        String saltedUserId = userId + ":" + userKeySalt;
        MessageDigest digest = MessageDigest.getInstance(HASH_ALGORITHM);
        byte[] keyBytes = digest.digest(saltedUserId.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(keyBytes).substring(0, 16); // 16 chars for AES-128
    }

    // Complete encryption process for registration
    public EncryptedUserData encryptUserData(String email, String displayName, String password, String userId) throws Exception {
        String userKey = generateUserKey(userId);
        
        // Layer 1: Encrypt with user key
        String emailLayer1 = encryptLayer1(email, userKey);
        String nameLayer1 = encryptLayer1(displayName, userKey);
        String passwordLayer1 = encryptLayer1(password, userKey);
        
        // Layer 2: Encrypt with master key
        String emailLayer2 = encryptLayer2(emailLayer1);
        String nameLayer2 = encryptLayer2(nameLayer1);
        String passwordLayer2 = encryptLayer2(passwordLayer1);
        
        // Layer 3: Hash email and password
        String hashDigest = hashLayer3(email, password);
        
        return new EncryptedUserData(emailLayer2, nameLayer2, passwordLayer2, hashDigest);
    }

    // Complete decryption process for user data retrieval
    public DecryptedUserData decryptUserData(String encryptedEmail, String encryptedName, String userId) throws Exception {
        String userKey = generateUserKey(userId);
        
        // Layer 2: Decrypt with master key
        String emailLayer1 = decryptLayer2(encryptedEmail);
        String nameLayer1 = decryptLayer2(encryptedName);
        
        // Layer 1: Decrypt with user key
        String email = decryptLayer1(emailLayer1, userKey);
        String displayName = decryptLayer1(nameLayer1, userKey);
        
        return new DecryptedUserData(email, displayName);
    }

    // Verify login credentials
    public boolean verifyLogin(String inputEmail, String inputPassword, String storedHashDigest) throws Exception {
        String inputHashDigest = hashLayer3(inputEmail, inputPassword);
        return inputHashDigest.equals(storedHashDigest);
    }

    // File encryption methods
    public byte[] encryptFile(byte[] fileData) throws Exception {
        SecretKey masterKey = generateKeyFromString(masterKeyString);
        Cipher cipher = Cipher.getInstance(AES_TRANSFORMATION);
        cipher.init(Cipher.ENCRYPT_MODE, masterKey);
        return cipher.doFinal(fileData);
    }

    public byte[] decryptFile(byte[] encryptedFileData) throws Exception {
        SecretKey masterKey = generateKeyFromString(masterKeyString);
        Cipher cipher = Cipher.getInstance(AES_TRANSFORMATION);
        cipher.init(Cipher.DECRYPT_MODE, masterKey);
        return cipher.doFinal(encryptedFileData);
    }

    // Helper methods
    private SecretKey generateKeyFromString(String keyString) throws Exception {
        MessageDigest digest = MessageDigest.getInstance(HASH_ALGORITHM);
        byte[] keyBytes = digest.digest(keyString.getBytes(StandardCharsets.UTF_8));
        byte[] key = new byte[16]; // AES-128 requires 16 bytes
        System.arraycopy(keyBytes, 0, key, 0, 16);
        return new SecretKeySpec(key, AES_ALGORITHM);
    }

    private String encrypt(String data, SecretKey key) throws Exception {
        Cipher cipher = Cipher.getInstance(AES_TRANSFORMATION);
        cipher.init(Cipher.ENCRYPT_MODE, key);
        byte[] encryptedBytes = cipher.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(encryptedBytes);
    }

    private String decrypt(String encryptedData, SecretKey key) throws Exception {
        Cipher cipher = Cipher.getInstance(AES_TRANSFORMATION);
        cipher.init(Cipher.DECRYPT_MODE, key);
        byte[] decodedBytes = Base64.getDecoder().decode(encryptedData);
        byte[] decryptedBytes = cipher.doFinal(decodedBytes);
        return new String(decryptedBytes, StandardCharsets.UTF_8);
    }

    // Data classes
    public static class EncryptedUserData {
        private final String encryptedEmail;
        private final String encryptedName;
        private final String encryptedPassword;
        private final String hashDigest;

        public EncryptedUserData(String encryptedEmail, String encryptedName, String encryptedPassword, String hashDigest) {
            this.encryptedEmail = encryptedEmail;
            this.encryptedName = encryptedName;
            this.encryptedPassword = encryptedPassword;
            this.hashDigest = hashDigest;
        }

        public String getEncryptedEmail() { return encryptedEmail; }
        public String getEncryptedName() { return encryptedName; }
        public String getEncryptedPassword() { return encryptedPassword; }
        public String getHashDigest() { return hashDigest; }
    }

    public static class DecryptedUserData {
        private final String email;
        private final String displayName;

        public DecryptedUserData(String email, String displayName) {
            this.email = email;
            this.displayName = displayName;
        }

        public String getEmail() { return email; }
        public String getDisplayName() { return displayName; }
    }
}