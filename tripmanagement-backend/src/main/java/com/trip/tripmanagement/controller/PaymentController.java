package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.dto.PaymentDtos.*;
import com.trip.tripmanagement.entity.Payment;
import com.trip.tripmanagement.service.PaymentService;
import com.trip.tripmanagement.service.PaymentWorkflowService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final PaymentWorkflowService paymentWorkflowService;

    public PaymentController(PaymentService paymentService, PaymentWorkflowService paymentWorkflowService) {
        this.paymentService = paymentService;
        this.paymentWorkflowService = paymentWorkflowService;
    }

    @GetMapping("/gateway-config")
    public ResponseEntity<java.util.Map<String, Object>> gatewayConfig() {
        return ResponseEntity.ok(paymentWorkflowService.getGatewayConfig());
    }

    @PostMapping("/create-order")
    public ResponseEntity<CreateOrderResponse> createOrder(
            Authentication auth,
            @Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(paymentWorkflowService.createOrder(auth.getName(), request));
    }

    @PostMapping("/verify")
    public ResponseEntity<Payment> verify(
            Authentication auth,
            @Valid @RequestBody VerifyPaymentRequest request) {
        return ResponseEntity.ok(paymentWorkflowService.verifyPayment(auth.getName(), request));
    }

    @GetMapping("/my-payments")
    public ResponseEntity<List<Payment>> myPayments(Authentication auth) {
        return ResponseEntity.ok(paymentWorkflowService.getMyPayments(auth.getName()));
    }

    // Legacy endpoints preserved
    @PostMapping
    public Payment create(@RequestBody Payment payment) {
        return paymentService.create(payment);
    }

    @GetMapping
    public List<Payment> getAll() {
        return paymentService.getAll();
    }

    @GetMapping("/{id}")
    public Payment getById(@PathVariable Integer id) {
        return paymentService.getById(id);
    }

    @PutMapping("/{id}")
    public Payment update(@PathVariable Integer id, @RequestBody Payment updatedPayment) {
        return paymentService.update(id, updatedPayment);
    }

    @PatchMapping("/{id}")
    public Payment patch(@PathVariable Integer id, @RequestBody Payment updatedPayment) {
        return paymentService.patch(id, updatedPayment);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Integer id) {
        paymentService.delete(id);
        return "Payment deleted successfully";
    }
}
