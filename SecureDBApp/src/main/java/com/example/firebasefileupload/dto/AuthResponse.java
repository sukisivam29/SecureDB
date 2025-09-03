package com.example.firebasefileupload.dto;

public class AuthResponse {
    private String token;
    private String uid;
    private String email;
    private String displayName;
    private String message;

    public AuthResponse(String token, String uid, String email, String displayName, String message) {
        this.token = token;
        this.uid = uid;
        this.email = email;
        this.displayName = displayName;
        this.message = message;
    }

    // Getters and setters
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getUid() { return uid; }
    public void setUid(String uid) { this.uid = uid; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}