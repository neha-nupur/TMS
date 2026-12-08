package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TransportCancellation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransportCancellationRepository extends JpaRepository<TransportCancellation, Integer> {
    List<TransportCancellation> findByTransportBookingId(Integer transportBookingId);
}
