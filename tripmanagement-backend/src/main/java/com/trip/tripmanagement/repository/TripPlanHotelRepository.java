package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TripPlanHotel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TripPlanHotelRepository extends JpaRepository<TripPlanHotel, Integer> {
    List<TripPlanHotel> findByTripPlanTripPlanId(Integer tripPlanId);
    Optional<TripPlanHotel> findByTripPlanTripPlanIdAndHotelHotelId(Integer tripPlanId, Integer hotelId);
    void deleteByTripPlanTripPlanId(Integer tripPlanId);
}
