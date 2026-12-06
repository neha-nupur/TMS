package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TripPlanDining;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TripPlanDiningRepository extends JpaRepository<TripPlanDining, Integer> {
    List<TripPlanDining> findByTripPlanTripPlanId(Integer tripPlanId);
    Optional<TripPlanDining> findByTripPlanTripPlanIdAndFoodFoodId(Integer tripPlanId, Integer foodId);
    void deleteByTripPlanTripPlanId(Integer tripPlanId);
}
