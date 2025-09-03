package com.example.firebasefileupload.service;

import com.example.firebasefileupload.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.concurrent.ExecutionException;

@Service
public class UserService {

    @Autowired
    private AuthService authService;

    /**
     * Get user profile data by user ID
     * This method demonstrates how to access user data in backend operations
     */
    public User getUserProfile(String userId) throws ExecutionException, InterruptedException {
        try {
            return authService.getUserById(userId);
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Example method showing how to use user data in business logic
     */
    public String getUserDisplayName(String userId) throws ExecutionException, InterruptedException {
        try {
            User user = getUserProfile(userId);
            return user != null ? user.getDisplayName() : "Unknown User";
        } catch (Exception e) {
            return "Unknown User";
        }
    }

    /**
     * Example method to check if user exists
     */
    public boolean userExists(String userId) throws ExecutionException, InterruptedException {
        try {
            User user = getUserProfile(userId);
            return user != null;
        } catch (Exception e) {
            return false;
        }
    }
}