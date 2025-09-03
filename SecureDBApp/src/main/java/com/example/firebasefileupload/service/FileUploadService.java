package com.example.firebasefileupload.service;

import com.example.firebasefileupload.dto.FileInfo;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.UUID;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

@Service
public class FileUploadService {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Autowired
    private Firestore firestore;

    @Autowired
    private EncryptionService encryptionService;

    public String uploadFile(MultipartFile file, String userId) throws IOException, ExecutionException, InterruptedException {
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null && originalFilename.contains(".") 
            ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
            : "";
        String uniqueFilename = UUID.randomUUID().toString() + fileExtension;

        byte[] originalFileData = file.getBytes();
        byte[] encryptedFileData;
        try {
            encryptedFileData = encryptionService.encryptFile(originalFileData);
        } catch (Exception e) {
            throw new IOException("Failed to encrypt file: " + e.getMessage(), e);
        }

        String encryptedFileBase64 = Base64.getEncoder().encodeToString(encryptedFileData);
        storeFileInFirestore(userId, uniqueFilename, originalFilename, file.getSize(), 
                           file.getContentType(), encryptedFileBase64);

        return uniqueFilename;
    }

    public boolean isValidFileSize(MultipartFile file) {
        return file.getSize() <= 10 * 1024 * 1024; // 10MB
    }

    public boolean isValidFileType(MultipartFile file) {
        String contentType = file.getContentType();
        return contentType != null && (
            contentType.startsWith("image/") ||
            contentType.startsWith("text/") ||
            contentType.equals("application/pdf") ||
            contentType.equals("application/msword") ||
            contentType.equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document")
        );
    }

    private void storeFileInFirestore(String userId, String filename, String originalName, long size, 
                                     String contentType, String encryptedContent) 
            throws ExecutionException, InterruptedException {
        
        String fileId = UUID.randomUUID().toString();
        
        Map<String, Object> fileDoc = new HashMap<>();
        fileDoc.put("created", true);
        fileDoc.put("createdAt", LocalDateTime.now().toString());
        firestore.collection("files").document(fileId).set(fileDoc).get();
        
        Map<String, Object> metadataData = new HashMap<>();
        metadataData.put("userId", userId);
        metadataData.put("originalName", originalName);
        metadataData.put("filename", filename);
        metadataData.put("contentType", contentType);
        metadataData.put("size", size);
        metadataData.put("uploadedAt", LocalDateTime.now().toString());
        metadataData.put("encrypted", true);
        
        Map<String, Object> contentData = new HashMap<>();
        contentData.put("data", encryptedContent);
        
        firestore.collection("files").document(fileId)
                .collection("metadata").document("info")
                .set(metadataData).get();
        
        firestore.collection("files").document(fileId)
                .collection("content").document("data")
                .set(contentData).get();
    }

    public List<FileInfo> getUserFiles(String userId) throws ExecutionException, InterruptedException {
        List<FileInfo> userFiles = new ArrayList<>();
        List<DocumentSnapshot> allFiles = new ArrayList<>(firestore.collection("files").get().get().getDocuments());
        
        for (DocumentSnapshot fileDoc : allFiles) {
            String fileId = fileDoc.getId();
            
            DocumentSnapshot metadataDoc = firestore.collection("files").document(fileId)
                    .collection("metadata").document("info").get().get();
            
            if (metadataDoc.exists()) {
                String fileUserId = metadataDoc.getString("userId");
                
                if (userId.equals(fileUserId)) {
                    String filename = metadataDoc.getString("filename");
                    String originalName = metadataDoc.getString("originalName");
                    Long size = metadataDoc.getLong("size");
                    String contentType = metadataDoc.getString("contentType");
                    String uploadedAtStr = metadataDoc.getString("uploadedAt");
                    
                    if (uploadedAtStr != null) {
                        LocalDateTime uploadedAt = LocalDateTime.parse(uploadedAtStr);
                        userFiles.add(new FileInfo(filename, originalName, size != null ? size : 0, contentType, uploadedAt));
                    }
                }
            }
        }
        
        return userFiles;
    }

    public Resource downloadFile(String userId, String filename) throws IOException, ExecutionException, InterruptedException {
        String fileId = findFileId(userId, filename);
        if (fileId == null) {
            throw new RuntimeException("File not found or access denied");
        }

        DocumentSnapshot contentDoc = firestore.collection("files").document(fileId)
                .collection("content").document("data").get().get();
        
        if (!contentDoc.exists()) {
            throw new RuntimeException("File content not found");
        }

        String encryptedFileBase64 = contentDoc.getString("data");
        if (encryptedFileBase64 == null) {
            throw new RuntimeException("File content not found");
        }

        byte[] encryptedFileData = Base64.getDecoder().decode(encryptedFileBase64);
        byte[] decryptedFileData;
        try {
            decryptedFileData = encryptionService.decryptFile(encryptedFileData);
        } catch (Exception e) {
            throw new IOException("Failed to decrypt file: " + e.getMessage(), e);
        }
        
        return new ByteArrayResource(decryptedFileData);
    }

    public boolean deleteFile(String userId, String filename) throws ExecutionException, InterruptedException {
        try {
            String fileId = findFileId(userId, filename);
            if (fileId == null) {
                return false;
            }

            firestore.collection("files").document(fileId).delete().get();
            firestore.collection("files").document(fileId)
                    .collection("metadata").document("info").delete().get();
            firestore.collection("files").document(fileId)
                    .collection("content").document("data").delete().get();
            
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private String findFileId(String userId, String filename) throws ExecutionException, InterruptedException {
        List<DocumentSnapshot> allFiles = new ArrayList<>(firestore.collection("files").get().get().getDocuments());
        
        for (DocumentSnapshot fileDoc : allFiles) {
            String fileId = fileDoc.getId();
            
            DocumentSnapshot metadataDoc = firestore.collection("files").document(fileId)
                    .collection("metadata").document("info").get().get();
            
            if (metadataDoc.exists()) {
                String fileUserId = metadataDoc.getString("userId");
                String storedFilename = metadataDoc.getString("filename");
                
                if (userId.equals(fileUserId) && filename.equals(storedFilename)) {
                    return fileId;
                }
            }
        }
        
        return null;
    }

    public String getOriginalFilename(String userId, String filename) {
        try {
            String fileId = findFileId(userId, filename);
            if (fileId != null) {
                DocumentSnapshot metadataDoc = firestore.collection("files").document(fileId)
                        .collection("metadata").document("info").get().get();
                if (metadataDoc.exists()) {
                    return metadataDoc.getString("originalName");
                }
            }
            return filename;
        } catch (Exception e) {
            return filename;
        }
    }

    public String getOriginalContentType(String userId, String filename) {
        try {
            String fileId = findFileId(userId, filename);
            if (fileId != null) {
                DocumentSnapshot metadataDoc = firestore.collection("files").document(fileId)
                        .collection("metadata").document("info").get().get();
                if (metadataDoc.exists()) {
                    return metadataDoc.getString("contentType");
                }
            }
            return "application/octet-stream";
        } catch (Exception e) {
            return "application/octet-stream";
        }
    }
}