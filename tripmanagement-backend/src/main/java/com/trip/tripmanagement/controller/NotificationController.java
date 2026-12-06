package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.Notification;
import com.trip.tripmanagement.entity.User;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.NotificationRepository;
import com.trip.tripmanagement.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final AuthService authService;

    public NotificationController(NotificationRepository notificationRepository, AuthService authService) {
        this.notificationRepository = notificationRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<Notification>> getMyNotifications(Authentication auth) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(notificationRepository.findByUserUserIdOrderByCreatedAtDesc(user.getUserId()));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Notification> markRead(Authentication auth, @PathVariable Integer id) {
        User user = authService.getAuthenticatedUser(auth.getName());
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!n.getUser().getUserId().equals(user.getUserId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not authorized");
        }
        n.setIsRead(true);
        return ResponseEntity.ok(notificationRepository.save(n));
    }

    @PostMapping("/read-all")
    public ResponseEntity<Map<String, String>> markAllRead(Authentication auth) {
        User user = authService.getAuthenticatedUser(auth.getName());
        List<Notification> list = notificationRepository.findByUserUserIdOrderByCreatedAtDesc(user.getUserId());
        list.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(list);
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }
}
