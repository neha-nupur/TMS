package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Integer> {
    List<WishlistItem> findByUserUserIdOrderByCreatedAtDesc(Integer userId);
    Optional<WishlistItem> findByUserUserIdAndItemTypeAndItemId(Integer userId, String itemType, Integer itemId);
}
