package com.example.firebasefileupload.dto;

import java.time.LocalDateTime;

public class FileInfo {
    private String filename;
    private String originalName;
    private long size;
    private String contentType;
    private LocalDateTime uploadedAt;

    public FileInfo(String filename, String originalName, long size, String contentType, LocalDateTime uploadedAt) {
        this.filename = filename;
        this.originalName = originalName;
        this.size = size;
        this.contentType = contentType;
        this.uploadedAt = uploadedAt;
    }

    // Getters and setters
    public String getFilename() { return filename; }
    public void setFilename(String filename) { this.filename = filename; }

    public String getOriginalName() { return originalName; }
    public void setOriginalName(String originalName) { this.originalName = originalName; }

    public long getSize() { return size; }
    public void setSize(long size) { this.size = size; }

    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }

    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }
}