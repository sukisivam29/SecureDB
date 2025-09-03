package com.example.firebasefileupload.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/test")
public class TestController {

    @GetMapping("/hello")
    public ResponseEntity<String> hello() {
        return ResponseEntity.ok("Hello! SecureDB is working!");
    }

    @PostMapping("/echo")
    public ResponseEntity<String> echo(@RequestBody String message) {
        return ResponseEntity.ok("Echo: " + message);
    }

    @GetMapping("/status")
    public ResponseEntity<String> status() {
        return ResponseEntity.ok("Server is running on port 8080");
    }

    @PostMapping("/register-test")
    public ResponseEntity<String> testRegister(@RequestBody String rawBody) {
        return ResponseEntity.ok("Received: " + rawBody);
    }
}