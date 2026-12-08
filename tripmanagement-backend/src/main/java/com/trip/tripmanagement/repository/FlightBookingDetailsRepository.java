package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.FlightBookingDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FlightBookingDetailsRepository extends JpaRepository<FlightBookingDetails, Integer> {
    Optional<FlightBookingDetails> findByTransportBookingId(Integer transportBookingId);
}
