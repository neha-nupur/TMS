package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HotelRepository extends JpaRepository<Hotel, Integer> {
    List<Hotel> findByDestinationDestinationId(Integer destinationId);
    List<Hotel> findByCityIgnoreCase(String city);
    List<Hotel> findByTripTripId(Integer tripId);
}
