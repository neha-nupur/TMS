package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TransportPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TransportPaymentRepository extends JpaRepository<TransportPayment, Integer> {
    Optional<TransportPayment> findByOrderId(String orderId);
    Optional<TransportPayment> findByGatewayOrderId(String gatewayOrderId);
    List<TransportPayment> findByTransportBookingIdOrderByCreatedAtDesc(Integer transportBookingId);
}
