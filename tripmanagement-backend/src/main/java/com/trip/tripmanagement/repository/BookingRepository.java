package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Integer> {
    List<Booking> findByUserUserId(Integer userId);
    List<Booking> findByUserUserIdOrderByBookingIdDesc(Integer userId);
    Optional<Booking> findByBookingReference(String bookingReference);
    Optional<Booking> findByTripPlanTripPlanId(Integer tripPlanId);
    long countByBookingStatus(String bookingStatus);
}
