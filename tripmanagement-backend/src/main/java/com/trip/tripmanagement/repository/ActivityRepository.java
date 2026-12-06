package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.Activity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActivityRepository extends JpaRepository<Activity, Integer> {
    List<Activity> findByDestinationDestinationId(Integer destinationId);
    List<Activity> findByLocationContainingIgnoreCase(String location);
    List<Activity> findByTripTripId(Integer tripId);
}
