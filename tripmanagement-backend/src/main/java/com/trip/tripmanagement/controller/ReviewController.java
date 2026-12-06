package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.Review;
import com.trip.tripmanagement.entity.User;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.ReviewRepository;
import com.trip.tripmanagement.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final AuthService authService;

    public ReviewController(ReviewRepository reviewRepository, AuthService authService) {
        this.reviewRepository = reviewRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<Review>> getRecentOrTarget(
            @RequestParam(required = false) String targetType,
            @RequestParam(required = false) Integer targetId) {
        if (targetType != null && targetId != null) {
            return ResponseEntity.ok(reviewRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc(targetType.toUpperCase(), targetId));
        }
        return ResponseEntity.ok(reviewRepository.findTop10ByOrderByCreatedAtDesc());
    }

    @PostMapping
    public ResponseEntity<Review> addReview(Authentication auth, @RequestBody Map<String, Object> payload) {
        User user = authService.getAuthenticatedUser(auth.getName());
        String targetType = payload.get("targetType") != null ? payload.get("targetType").toString().toUpperCase() : "DESTINATION";
        Integer targetId = payload.get("targetId") != null ? Integer.valueOf(payload.get("targetId").toString()) : null;
        String comment = payload.get("comment") != null ? payload.get("comment").toString().trim() : "";
        Integer rating = payload.get("rating") != null ? Integer.valueOf(payload.get("rating").toString()) : 5;

        if (targetId == null || comment.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "targetId and comment are required");
        }
        rating = Math.max(1, Math.min(5, rating));

        Review r = new Review();
        r.setUser(user);
        r.setTargetType(targetType);
        r.setTargetId(targetId);
        r.setReviewerName(user.getFullName());
        r.setRating(rating);
        r.setComment(comment);
        r.setIsDemo(false);
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewRepository.save(r));
    }
}
