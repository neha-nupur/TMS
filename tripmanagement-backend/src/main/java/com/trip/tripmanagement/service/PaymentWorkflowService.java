package com.trip.tripmanagement.service;

import com.trip.tripmanagement.dto.PaymentDtos.*;
import com.trip.tripmanagement.entity.Booking;
import com.trip.tripmanagement.entity.Notification;
import com.trip.tripmanagement.entity.Payment;
import com.trip.tripmanagement.entity.User;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.BookingRepository;
import com.trip.tripmanagement.repository.NotificationRepository;
import com.trip.tripmanagement.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentWorkflowService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final NotificationRepository notificationRepository;
    private final BookingWorkflowService bookingWorkflowService;
    private final RazorpayGatewayService razorpayGatewayService;
    private final AuthService authService;

    public PaymentWorkflowService(
            PaymentRepository paymentRepository,
            BookingRepository bookingRepository,
            NotificationRepository notificationRepository,
            BookingWorkflowService bookingWorkflowService,
            RazorpayGatewayService razorpayGatewayService,
            AuthService authService) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.notificationRepository = notificationRepository;
        this.bookingWorkflowService = bookingWorkflowService;
        this.razorpayGatewayService = razorpayGatewayService;
        this.authService = authService;
    }

    public Map<String, Object> getGatewayConfig() {
        return razorpayGatewayService.getGatewayPublicConfig();
    }

    @Transactional
    public CreateOrderResponse createOrder(String userEmail, CreateOrderRequest req) {
        Booking booking = bookingWorkflowService.getAuthorizedBooking(userEmail, req.getBookingId());

        if ("CONFIRMED".equalsIgnoreCase(booking.getBookingStatus()) ||
            "SUCCESS".equalsIgnoreCase(booking.getPaymentStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "This booking has already been paid and confirmed.");
        }
        if ("CANCELLED".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot pay for a cancelled booking.");
        }

        BigDecimal authoritativeAmount = booking.getTotalAmount() != null
                ? booking.getTotalAmount()
                : BigDecimal.ZERO;

        if (authoritativeAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Booking total must be greater than zero.");
        }

        Map<String, Object> gw = razorpayGatewayService.createGatewayOrder(authoritativeAmount, booking.getBookingReference());
        String gateway = String.valueOf(gw.get("gateway"));
        String gwOrderId = String.valueOf(gw.get("gatewayOrderId"));
        boolean testMode = Boolean.TRUE.equals(gw.get("testMode"));

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setTrip(booking.getTrip());
        payment.setUser(booking.getUser());
        payment.setOrderId("ORD-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        payment.setGatewayOrderId(gwOrderId);
        payment.setPaymentMethod(req.getPaymentMethod().toUpperCase());
        payment.setPaymentStatus("CREATED");
        payment.setPaymentDate(LocalDate.now());
        payment.setAmount(authoritativeAmount);
        payment.setRefund(BigDecimal.ZERO);
        payment.setProvider(gateway);
        payment.setCreatedAt(LocalDateTime.now());

        Payment saved = paymentRepository.save(payment);
        return new CreateOrderResponse(
                saved.getPaymentId(),
                saved.getOrderId(),
                saved.getGatewayOrderId(),
                razorpayGatewayService.getPublicKeyId(),
                testMode,
                List.of("UPI", "CARD", "NET_BANKING", "WALLET"),
                saved.getAmount(),
                gateway,
                booking.getBookingReference()
        );
    }

    @Transactional
    public Payment verifyPayment(String userEmail, VerifyPaymentRequest req) {
        Payment payment = paymentRepository.findByOrderId(req.getOrderId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment order not found"));

        User user = authService.getAuthenticatedUser(userEmail);
        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole());
        if (!isAdmin && payment.getUser() != null && !payment.getUser().getUserId().equals(user.getUserId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not authorized to verify this payment.");
        }

        if ("SUCCESS".equalsIgnoreCase(payment.getPaymentStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "Payment has already been verified.");
        }

        String outcome = req.getOutcome().trim().toUpperCase();
        if (razorpayGatewayService.isRazorpayConfigured() && "SUCCESS".equals(outcome)) {
            String gwOrderId = req.getRazorpayOrderId() != null ? req.getRazorpayOrderId() : payment.getGatewayOrderId();
            boolean validSig = razorpayGatewayService.verifyPaymentSignature(
                    gwOrderId, req.getRazorpayPaymentId(), req.getRazorpaySignature());
            if (!validSig) {
                payment.setPaymentStatus("FAILED");
                payment.setFailureReason("Invalid Razorpay payment signature.");
                payment.setVerifiedAt(LocalDateTime.now());
                paymentRepository.save(payment);
                throw new ApiException(HttpStatus.BAD_REQUEST, "Payment signature verification failed.");
            }
            payment.setGatewaySignature(req.getRazorpaySignature());
            payment.setTransactionId(req.getRazorpayPaymentId());
        }
        Booking booking = payment.getBooking();

        if ("SUCCESS".equals(outcome)) {
            payment.setPaymentStatus("SUCCESS");
            payment.setTransactionId(req.getTransactionId() != null && !req.getTransactionId().isBlank()
                    ? req.getTransactionId()
                    : "TXN-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
            payment.setVerifiedAt(LocalDateTime.now());
            payment.setPaymentDate(LocalDate.now());

            if (booking != null) {
                booking.setBookingStatus("CONFIRMED");
                booking.setPaymentStatus("SUCCESS");
                bookingRepository.save(booking);
            }
        } else if ("CANCELLED".equals(outcome)) {
            payment.setPaymentStatus("CANCELLED");
            payment.setFailureReason(req.getFailureReason() != null ? req.getFailureReason() : "Payment cancelled by user");
            if (booking != null && !"CONFIRMED".equalsIgnoreCase(booking.getBookingStatus())) {
                booking.setPaymentStatus("CANCELLED");
                bookingRepository.save(booking);
            }
        } else {
            payment.setPaymentStatus("FAILED");
            payment.setFailureReason(req.getFailureReason() != null ? req.getFailureReason() : "Payment declined");
            if (booking != null && !"CONFIRMED".equalsIgnoreCase(booking.getBookingStatus())) {
                booking.setPaymentStatus("FAILED");
                bookingRepository.save(booking);
            }
        }

        Payment saved = paymentRepository.save(payment);
        if (payment.getUser() != null) {
            Notification notif = new Notification();
            notif.setUser(payment.getUser());
            notif.setType("PAYMENT");
            notif.setTitle("SUCCESS".equals(outcome) ? "Payment Confirmed!" : "Payment " + outcome);
            notif.setMessage("SUCCESS".equals(outcome)
                    ? "Payment " + saved.getOrderId() + " verified. Your booking is now CONFIRMED."
                    : "Payment " + saved.getOrderId() + " did not complete (" + outcome + "). Booking remains PENDING.");
            notificationRepository.save(notif);
        }
        return saved;
    }

    public List<Payment> getMyPayments(String userEmail) {
        User user = authService.getAuthenticatedUser(userEmail);
        return paymentRepository.findByUserUserIdOrderByPaymentIdDesc(user.getUserId());
    }
}
