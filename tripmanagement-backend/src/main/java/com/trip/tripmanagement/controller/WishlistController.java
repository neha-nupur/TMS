package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.User;
import com.trip.tripmanagement.entity.WishlistItem;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.WishlistItemRepository;
import com.trip.tripmanagement.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistItemRepository wishlistRepository;
    private final AuthService authService;

    public WishlistController(WishlistItemRepository wishlistRepository, AuthService authService) {
        this.wishlistRepository = wishlistRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<WishlistItem>> getMyWishlist(Authentication auth) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(wishlistRepository.findByUserUserIdOrderByCreatedAtDesc(user.getUserId()));
    }

    @PostMapping
    public ResponseEntity<WishlistItem> addToWishlist(
            Authentication auth,
            @RequestBody Map<String, Object> payload) {
        User user = authService.getAuthenticatedUser(auth.getName());
        String itemType = payload.get("itemType") != null ? payload.get("itemType").toString().toUpperCase() : "TRIP";
        Integer itemId = payload.get("itemId") != null ? Integer.valueOf(payload.get("itemId").toString()) : null;
        if (itemId == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "itemId is required");
        }

        var existing = wishlistRepository.findByUserUserIdAndItemTypeAndItemId(user.getUserId(), itemType, itemId);
        if (existing.isPresent()) {
            return ResponseEntity.ok(existing.get());
        }

        WishlistItem item = new WishlistItem();
        item.setUser(user);
        item.setItemType(itemType);
        item.setItemId(itemId);
        return ResponseEntity.status(HttpStatus.CREATED).body(wishlistRepository.save(item));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> removeFromWishlist(Authentication auth, @PathVariable Integer id) {
        User user = authService.getAuthenticatedUser(auth.getName());
        WishlistItem item = wishlistRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Wishlist item not found"));

        if (!item.getUser().getUserId().equals(user.getUserId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not authorized to remove this item");
        }
        wishlistRepository.delete(item);
        return ResponseEntity.ok(Map.of("message", "Removed from wishlist"));
    }
}
