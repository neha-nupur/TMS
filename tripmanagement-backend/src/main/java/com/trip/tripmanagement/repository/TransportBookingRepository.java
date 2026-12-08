package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TransportBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TransportBookingRepository extends JpaRepository<TransportBooking, Integer> {
    Optional<TransportBooking> findByBookingRef(String bookingRef);
    Optional<TransportBooking> findByIdempotencyKey(String idempotencyKey);
    List<TransportBooking> findByUserUserIdOrderByCreatedAtDesc(Integer userId);
    List<TransportBooking> findByTripPlanTripPlanIdOrderByCreatedAtDesc(Integer tripPlanId);
    long countByUserUserIdAndCreatedAtAfter(Integer userId, LocalDateTime after);
    List<TransportBooking> findAllByOrderByCreatedAtDesc();
}
