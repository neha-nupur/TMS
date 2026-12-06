package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TripPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TripPlanRepository extends JpaRepository<TripPlan, Integer> {
    List<TripPlan> findByUserUserIdOrderByUpdatedAtDesc(Integer userId);
    List<TripPlan> findByUserUserIdAndStatusOrderByUpdatedAtDesc(Integer userId, String status);
}
