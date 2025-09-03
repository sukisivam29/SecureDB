package com.example.firebasefileupload.controller;

import com.example.firebasefileupload.dto.FileInfo;
import com.example.firebasefileupload.dto.FileUploadResponse;
import com.example.firebasefileupload.service.FileUploadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/files")
@CrossOrigin(origins = "*")
public class FileUploadController {

    @Autowired
    private FileUploadService fileUploadService;

    @PostMapping("/upload")
    public ResponseEntity<FileUploadResponse> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestHeader("Authorization") String authHeader) {
        
        try {
            String userId = extractUserIdFromToken(authHeader);
            if (userId == null) {
                return ResponseEntity.status(401)
                    .body(new FileUploadResponse(null, "Invalid or missing authentication token", false));
            }

            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new FileUploadResponse(null, "File is empty", false));
            }

            if (!fileUploadService.isValidFileSize(file)) {
                return ResponseEntity.badRequest()
                    .body(new FileUploadResponse(null, "File size exceeds 10MB limit", false));
            }

            if (!fileUploadService.isValidFileType(file)) {
                return ResponseEntity.badRequest()
                    .body(new FileUploadResponse(null, "File type not supported", false));
            }

            String filename = fileUploadService.uploadFile(file, userId);
            return ResponseEntity.ok(new FileUploadResponse(filename, "File uploaded successfully", true));
                
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(new FileUploadResponse(null, "Upload failed: " + e.getMessage(), false));
        }
    }

    @GetMapping("/list")
    public ResponseEntity<List<FileInfo>> listUserFiles(@RequestHeader("Authorization") String authHeader) {
        try {
            String userId = extractUserIdFromToken(authHeader);
            if (userId == null) {
                return ResponseEntity.status(401).build();
            }

            List<FileInfo> userFiles = fileUploadService.getUserFiles(userId);
            return ResponseEntity.ok(userFiles);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/download/{filename}")
    public ResponseEntity<Resource> downloadFile(
            @PathVariable String filename,
            @RequestHeader("Authorization") String authHeader) {
        try {
            String userId = extractUserIdFromToken(authHeader);
            if (userId == null) {
                return ResponseEntity.status(401).build();
            }

            Resource resource = fileUploadService.downloadFile(userId, filename);
            String originalFilename = fileUploadService.getOriginalFilename(userId, filename);
            String contentType = fileUploadService.getOriginalContentType(userId, filename);
            
            return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + originalFilename + "\"")
                .body(resource);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/delete/{filename}")
    public ResponseEntity<FileUploadResponse> deleteFile(
            @PathVariable String filename,
            @RequestHeader("Authorization") String authHeader) {
        try {
            String userId = extractUserIdFromToken(authHeader);
            if (userId == null) {
                return ResponseEntity.status(401)
                    .body(new FileUploadResponse(filename, "Invalid or missing authentication token", false));
            }

            boolean deleted = fileUploadService.deleteFile(userId, filename);
            
            if (deleted) {
                return ResponseEntity.ok(new FileUploadResponse(filename, "File deleted successfully", true));
            } else {
                return ResponseEntity.status(404)
                    .body(new FileUploadResponse(filename, "File not found or access denied", false));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(new FileUploadResponse(filename, "Delete failed: " + e.getMessage(), false));
        }
    }

    private String extractUserIdFromToken(String authHeader) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return null;
            }
            
            String token = authHeader.substring(7);
            String[] tokenParts = token.split("\\.");
            if (tokenParts.length != 3) {
                return null;
            }
            
            String payload = new String(java.util.Base64.getUrlDecoder().decode(tokenParts[1]));
            
            if (payload.contains("\"uid\":\"")) {
                int startIndex = payload.indexOf("\"uid\":\"") + 7;
                int endIndex = payload.indexOf("\"", startIndex);
                if (endIndex > startIndex) {
                    return payload.substring(startIndex, endIndex);
                }
            }
            
            if (payload.contains("\"sub\":\"")) {
                int startIndex = payload.indexOf("\"sub\":\"") + 7;
                int endIndex = payload.indexOf("\"", startIndex);
                if (endIndex > startIndex) {
                    return payload.substring(startIndex, endIndex);
                }
            }
            
            return null;
        } catch (Exception e) {
            return null;
        }
    }
}