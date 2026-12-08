package com.trip.tripmanagement.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.trip.tripmanagement.entity.Booking;
import com.trip.tripmanagement.entity.Payment;
import com.trip.tripmanagement.entity.ProviderWebhookEvent;
import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.entity.TransportPayment;
import com.trip.tripmanagement.repository.BookingRepository;
import com.trip.tripmanagement.repository.PaymentRepository;
import com.trip.tripmanagement.repository.ProviderWebhookEventRepository;
import com.trip.tripmanagement.repository.TransportBookingRepository;
import com.trip.tripmanagement.repository.TransportPaymentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class RazorpayGatewayService {

    private final boolean razorpayEnabled;
    private final String keyId;
    private final String keySecret;
    private final String webhookSecret;
    private final String paymentMode;
    private final String currency;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final ProviderWebhookEventRepository webhookRepo;
    private final TransportPaymentRepository transportPaymentRepo;
    private final TransportBookingRepository transportBookingRepo;
    private final PaymentRepository paymentRepo;
    private final BookingRepository bookingRepo;

    public RazorpayGatewayService(
            @Value("${app.payment.razorpay.enabled:false}") boolean razorpayEnabled,
            @Value("${app.payment.razorpay.key-id:}") String keyId,
            @Value("${app.payment.razorpay.key-secret:}") String keySecret,
            @Value("${app.payment.razorpay.webhook-secret:}") String webhookSecret,
            @Value("${app.payment.mode:TEST}") String paymentMode,
            @Value("${app.payment.currency:INR}") String currency,
            ObjectMapper objectMapper,
            ProviderWebhookEventRepository webhookRepo,
            TransportPaymentRepository transportPaymentRepo,
            TransportBookingRepository transportBookingRepo,
            PaymentRepository paymentRepo,
            BookingRepository bookingRepo) {
        this.razorpayEnabled = razorpayEnabled;
        this.keyId = keyId == null ? "" : keyId.trim();
        this.keySecret = keySecret == null ? "" : keySecret.trim();
        this.webhookSecret = webhookSecret == null ? "" : webhookSecret.trim();
        this.paymentMode = paymentMode == null ? "TEST" : paymentMode.trim();
        this.currency = currency == null ? "INR" : currency.trim();
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
        this.webhookRepo = webhookRepo;
        this.transportPaymentRepo = transportPaymentRepo;
        this.transportBookingRepo = transportBookingRepo;
        this.paymentRepo = paymentRepo;
        this.bookingRepo = bookingRepo;
    }

    public boolean isRazorpayConfigured() {
        return razorpayEnabled
                && !keyId.isBlank() && !keyId.startsWith("PASTE_")
                && !keySecret.isBlank() && !keySecret.startsWith("PASTE_");
    }

    public Map<String, Object> getGatewayPublicConfig() {
        boolean configured = isRazorpayConfigured();
        Map<String, Object> cfg = new java.util.LinkedHashMap<>();
        cfg.put("provider", "razorpay");
        cfg.put("razorpayEnabled", configured);
        cfg.put("razorpayKeyId", configured ? keyId : null);
        cfg.put("currency", currency);
        cfg.put("mode", configured ? getEffectiveGatewayLabel() : "TEST_MODE");
        cfg.put("testMode", !configured || !keyId.startsWith("rzp_live_"));
        cfg.put("supportedMethods", java.util.List.of("UPI", "CARD", "NET_BANKING", "WALLET"));
        return cfg;
    }

    public String getEffectiveGatewayLabel() {
        if (!isRazorpayConfigured()) return "TEST_MODE";
        return keyId.startsWith("rzp_live_") ? "RAZORPAY_LIVE" : "RAZORPAY_TEST";
    }

    public String getPublicKeyId() {
        return isRazorpayConfigured() ? keyId : null;
    }

    public Map<String, Object> createGatewayOrder(BigDecimal amountInr, String receipt) {
        if (!isRazorpayConfigured()) {
            return Map.of(
                    "gateway", "TEST_MODE",
                    "gatewayOrderId", "TEST_ORD_" + UUID.randomUUID().toString().substring(0, 10).toUpperCase(),
                    "testMode", true
            );
        }
        try {
            long paise = amountInr.multiply(BigDecimal.valueOf(100)).longValue();
            String body = objectMapper.writeValueAsString(Map.of(
                    "amount", paise,
                    "currency", "INR",
                    "receipt", receipt
            ));
            String auth = Base64.getEncoder().encodeToString((keyId + ":" + keySecret).getBytes(StandardCharsets.UTF_8));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.razorpay.com/v1/orders"))
                    .header("Authorization", "Basic " + auth)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(15))
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 200 && res.statusCode() < 300) {
                JsonNode node = objectMapper.readTree(res.body());
                return Map.of(
                        "gateway", getEffectiveGatewayLabel(),
                        "gatewayOrderId", node.path("id").asText(),
                        "testMode", !keyId.startsWith("rzp_live_")
                );
            }
            throw new IllegalStateException("Razorpay order API returned HTTP " + res.statusCode());
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to create Razorpay order: " + ex.getMessage(), ex);
        }
    }

    public boolean verifyPaymentSignature(String gatewayOrderId, String gatewayPaymentId, String signature) {
        if (!isRazorpayConfigured()) {
            return false;
        }
        if (gatewayOrderId == null || gatewayPaymentId == null || signature == null) {
            return false;
        }
        String payload = gatewayOrderId + "|" + gatewayPaymentId;
        return constantTimeHmacMatches(payload, keySecret, signature);
    }

    public boolean verifyWebhookSignature(String rawPayload, String signatureHeader) {
        if (webhookSecret.isBlank() || signatureHeader == null || signatureHeader.isBlank()) {
            return false;
        }
        return constantTimeHmacMatches(rawPayload, webhookSecret, signatureHeader);
    }

    @Transactional
    public String processRazorpayWebhook(String rawPayload, String signatureHeader, String eventIdHeader) {
        boolean sigValid = verifyWebhookSignature(rawPayload, signatureHeader);
        String eventId = (eventIdHeader != null && !eventIdHeader.isBlank())
                ? eventIdHeader
                : "HASH_" + Integer.toHexString(rawPayload.hashCode());

        Optional<ProviderWebhookEvent> existing = webhookRepo.findByEventId(eventId);
        if (existing.isPresent()) {
            return "IGNORED_DUPLICATE";
        }

        ProviderWebhookEvent event = new ProviderWebhookEvent();
        event.setSource("RAZORPAY");
        event.setEventId(eventId);
        event.setSignatureValid(sigValid);
        event.setPayloadJson(rawPayload);

        if (!sigValid) {
            event.setEventType("INVALID_SIGNATURE");
            event.setStatus("FAILED");
            webhookRepo.save(event);
            throw new SecurityException("Invalid Razorpay webhook signature.");
        }

        try {
            JsonNode root = objectMapper.readTree(rawPayload);
            String eventType = root.path("event").asText("unknown");
            event.setEventType(eventType);

            if ("payment.captured".equals(eventType) || "order.paid".equals(eventType)) {
                JsonNode paymentEntity = root.path("payload").path("payment").path("entity");
                String gwOrderId = paymentEntity.path("order_id").asText(null);
                String gwPayId = paymentEntity.path("id").asText(null);
                if (gwOrderId != null) {
                    transportPaymentRepo.findByGatewayOrderId(gwOrderId).ifPresent(tp -> {
                        if (!"CAPTURED".equals(tp.getStatus())) {
                            tp.setStatus("CAPTURED");
                            tp.setGatewayPaymentId(gwPayId);
                            tp.setVerifiedAt(LocalDateTime.now());
                            transportPaymentRepo.save(tp);
                            TransportBooking tb = tp.getTransportBooking();
                            tb.setPaymentStatus("CAPTURED");
                            tb.setUpdatedAt(LocalDateTime.now());
                            transportBookingRepo.save(tb);
                        }
                    });
                    paymentRepo.findByGatewayOrderId(gwOrderId).ifPresent(p -> {
                        if (!"SUCCESS".equalsIgnoreCase(p.getPaymentStatus())) {
                            p.setPaymentStatus("SUCCESS");
                            p.setTransactionId(gwPayId);
                            p.setVerifiedAt(LocalDateTime.now());
                            paymentRepo.save(p);
                            Booking bk = p.getBooking();
                            if (bk != null && !"CANCELLED".equalsIgnoreCase(bk.getBookingStatus())) {
                                bk.setPaymentStatus("SUCCESS");
                                bk.setBookingStatus("CONFIRMED");
                                bookingRepo.save(bk);
                            }
                        }
                    });
                }
            } else if ("payment.failed".equals(eventType)) {
                JsonNode paymentEntity = root.path("payload").path("payment").path("entity");
                String gwOrderId = paymentEntity.path("order_id").asText(null);
                if (gwOrderId != null) {
                    String errDesc = paymentEntity.path("error_description").asText("Webhook payment failed");
                    transportPaymentRepo.findByGatewayOrderId(gwOrderId).ifPresent(tp -> {
                        tp.setStatus("FAILED");
                        tp.setFailureReason(errDesc);
                        tp.setVerifiedAt(LocalDateTime.now());
                        transportPaymentRepo.save(tp);
                        TransportBooking tb = tp.getTransportBooking();
                        tb.setPaymentStatus("FAILED");
                        tb.setUpdatedAt(LocalDateTime.now());
                        transportBookingRepo.save(tb);
                    });
                    paymentRepo.findByGatewayOrderId(gwOrderId).ifPresent(p -> {
                        if (!"SUCCESS".equalsIgnoreCase(p.getPaymentStatus())) {
                            p.setPaymentStatus("FAILED");
                            p.setFailureReason(errDesc);
                            p.setVerifiedAt(LocalDateTime.now());
                            paymentRepo.save(p);
                            Booking bk = p.getBooking();
                            if (bk != null && !"CONFIRMED".equalsIgnoreCase(bk.getBookingStatus())) {
                                bk.setPaymentStatus("FAILED");
                                bookingRepo.save(bk);
                            }
                        }
                    });
                }
            }
            event.setStatus("PROCESSED");
            webhookRepo.save(event);
            return "PROCESSED";
        } catch (Exception ex) {
            event.setStatus("FAILED");
            webhookRepo.save(event);
            throw new IllegalStateException("Webhook processing error: " + ex.getMessage(), ex);
        }
    }

    private boolean constantTimeHmacMatches(String data, String secret, String expectedHex) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return MessageDigest.isEqual(
                    sb.toString().getBytes(StandardCharsets.UTF_8),
                    expectedHex.trim().toLowerCase().getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception e) {
            return false;
        }
    }
}
