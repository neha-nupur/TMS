package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TransportPassenger;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransportPassengerRepository extends JpaRepository<TransportPassenger, Integer> {
    List<TransportPassenger> findByTransportBookingId(Integer transportBookingId);
}
