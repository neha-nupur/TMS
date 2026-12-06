package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.Destination;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DestinationRepository extends JpaRepository<Destination, Integer> {
    List<Destination> findByDestinationNameContainingIgnoreCaseOrStateContainingIgnoreCase(String name, String state);
}
