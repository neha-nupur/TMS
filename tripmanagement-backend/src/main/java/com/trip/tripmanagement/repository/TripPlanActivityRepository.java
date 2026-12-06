package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TripPlanActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TripPlanActivityRepository extends JpaRepository<TripPlanActivity, Integer> {
    List<TripPlanActivity> findByTripPlanTripPlanId(Integer tripPlanId);
    Optional<TripPlanActivity> findByTripPlanTripPlanIdAndActivityActivityId(Integer tripPlanId, Integer activityId);
    void deleteByTripPlanTripPlanId(Integer tripPlanId);
}
