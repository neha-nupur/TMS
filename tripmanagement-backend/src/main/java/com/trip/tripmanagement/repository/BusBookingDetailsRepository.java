package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.BusBookingDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BusBookingDetailsRepository extends JpaRepository<BusBookingDetails, Integer> {
    Optional<BusBookingDetails> findByTransportBookingId(Integer transportBookingId);
}
