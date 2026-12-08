package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    Optional<Payment> findByOrderId(String orderId);
    Optional<Payment> findByGatewayOrderId(String gatewayOrderId);
    List<Payment> findByUserUserIdOrderByPaymentIdDesc(Integer userId);
    List<Payment> findByBookingBookingId(Integer bookingId);
}
