package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TrainBookingDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TrainBookingDetailsRepository extends JpaRepository<TrainBookingDetails, Integer> {
    Optional<TrainBookingDetails> findByTransportBookingId(Integer transportBookingId);
}
