package com.example.firebasefileupload.dto;

public class FileUploadResponse {
    private String filename;
    private String message;
    private boolean success;

    public FileUploadResponse(String filename, String message, boolean success) {
        this.filename = filename;
        this.message = message;
        this.success = success;
    }

    public String getFilename() { return filename; }
    public void setFilename(String filename) { this.filename = filename; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
}