package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.ContactMessage;
import com.trip.tripmanagement.repository.ContactMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
@CrossOrigin(origins = "http://localhost:5173")
public class ContactMessageController {

    @Autowired
    private ContactMessageRepository contactMessageRepository;

    @PostMapping
    public ResponseEntity<?> submitContactMessage(@RequestBody ContactMessage payload) {
        if (payload.getFullName() == null || payload.getFullName().trim().isEmpty() ||
            payload.getEmail() == null || !payload.getEmail().contains("@") ||
            payload.getMessage() == null || payload.getMessage().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid contact information provided"));
        }

        ContactMessage saved = contactMessageRepository.save(payload);
        return ResponseEntity.ok(Map.of("message", "Message securely delivered to concierge"));
    }
}
