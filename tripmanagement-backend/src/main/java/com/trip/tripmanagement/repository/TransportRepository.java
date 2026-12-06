package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.Transport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransportRepository extends JpaRepository<Transport, Integer> {
    List<Transport> findByDestinationDestinationId(Integer destinationId);
    List<Transport> findByArrivalCityContainingIgnoreCase(String arrivalCity);
    List<Transport> findByTripTripId(Integer tripId);
}
