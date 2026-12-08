package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TransportRefund;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransportRefundRepository extends JpaRepository<TransportRefund, Integer> {
    List<TransportRefund> findByTransportBookingId(Integer transportBookingId);
    List<TransportRefund> findAllByOrderByCreatedAtDesc();
}
