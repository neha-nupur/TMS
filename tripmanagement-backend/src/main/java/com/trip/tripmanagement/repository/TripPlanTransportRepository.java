package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TripPlanTransport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TripPlanTransportRepository extends JpaRepository<TripPlanTransport, Integer> {
    List<TripPlanTransport> findByTripPlanTripPlanId(Integer tripPlanId);
    Optional<TripPlanTransport> findByTripPlanTripPlanIdAndDirection(Integer tripPlanId, String direction);
    void deleteByTripPlanTripPlanId(Integer tripPlanId);
}
