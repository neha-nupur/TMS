package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.service.RazorpayGatewayService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/webhooks")
public class WebhookController {

    private final RazorpayGatewayService razorpayGatewayService;

    public WebhookController(RazorpayGatewayService razorpayGatewayService) {
        this.razorpayGatewayService = razorpayGatewayService;
    }

    @PostMapping("/razorpay")
    public ResponseEntity<Map<String, String>> razorpayWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature,
            @RequestHeader(value = "X-Razorpay-Event-Id", required = false) String eventId) {
        try {
            String result = razorpayGatewayService.processRazorpayWebhook(payload, signature, eventId);
            return ResponseEntity.ok(Map.of("status", result));
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
        }
    }
}
