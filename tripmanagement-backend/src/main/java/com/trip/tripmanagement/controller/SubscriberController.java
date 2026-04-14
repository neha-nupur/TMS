package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.Subscriber;
import com.trip.tripmanagement.repository.SubscriberRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/subscribers")
@CrossOrigin(origins = "http://localhost:5173")
public class SubscriberController {

    @Autowired
    private SubscriberRepository subscriberRepository;

    @PostMapping
    public ResponseEntity<?> subscribe(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        
        if (email == null || email.trim().isEmpty() || !email.contains("@")) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid email address"));
        }

        if (subscriberRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is already subscribed"));
        }

        Subscriber subscriber = new Subscriber();
        subscriber.setEmail(email.trim());
        subscriberRepository.save(subscriber);

        return ResponseEntity.ok(Map.of("message", "Successfully subscribed to the newsletter"));
    }
}
