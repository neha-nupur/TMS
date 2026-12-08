package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.CabBookingDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CabBookingDetailsRepository extends JpaRepository<CabBookingDetails, Integer> {
    Optional<CabBookingDetails> findByTransportBookingId(Integer transportBookingId);
}
