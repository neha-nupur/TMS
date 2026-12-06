package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Integer> {
    List<Review> findByTargetTypeAndTargetIdOrderByCreatedAtDesc(String targetType, Integer targetId);
    List<Review> findTop10ByOrderByCreatedAtDesc();
}
