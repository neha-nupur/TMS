package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.service.TransportBookingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/transport/bookings")
public class TransportBookingController {

    private final TransportBookingService bookingService;

    public TransportBookingController(TransportBookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            Authentication auth,
            @RequestBody Map<String, Object> payload) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createTransportBooking(auth.getName(), payload));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Map<String, Object>>> myBookings(Authentication auth) {
        return ResponseEntity.ok(bookingService.getMyTransportBookings(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> detail(Authentication auth, @PathVariable Integer id) {
        return ResponseEntity.ok(bookingService.getTransportBookingDetail(auth.getName(), id));
    }

    @PostMapping("/{id}/payment/create-order")
    public ResponseEntity<Map<String, Object>> createPaymentOrder(
            Authentication auth,
            @PathVariable Integer id,
            @RequestBody(required = false) Map<String, String> body) {
        String method = body != null ? body.getOrDefault("paymentMethod", "UPI") : "UPI";
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createPaymentOrder(auth.getName(), id, method));
    }

    @PostMapping("/{id}/payment/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(
            Authentication auth,
            @PathVariable Integer id,
            @RequestBody Map<String, Object> payload) {
        return ResponseEntity.ok(bookingService.verifyPaymentAndConfirm(auth.getName(), id, payload));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Map<String, Object>> cancel(
            Authentication auth,
            @PathVariable Integer id,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.getOrDefault("reason", "Cancelled by user") : "Cancelled by user";
        return ResponseEntity.ok(bookingService.cancelTransportBooking(auth.getName(), id, reason));
    }
}
