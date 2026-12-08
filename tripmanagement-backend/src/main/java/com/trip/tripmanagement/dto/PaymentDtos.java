package com.trip.tripmanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class PaymentDtos {

    public static class CreateOrderRequest {
        @NotNull(message = "Booking ID is required")
        private Integer bookingId;

        @NotBlank(message = "Payment method is required")
        private String paymentMethod = "UPI"; // UPI, CARD, NET_BANKING

        public Integer getBookingId() { return bookingId; }
        public void setBookingId(Integer bookingId) { this.bookingId = bookingId; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    }

    public static class CreateOrderResponse {
        private Integer paymentId;
        private String orderId;
        private String gatewayOrderId;
        private String razorpayKeyId;
        private Boolean testMode;
        private java.util.List<String> supportedMethods;
        private BigDecimal amount;
        private String currency = "INR";
        private String mode;
        private String bookingReference;

        public CreateOrderResponse(Integer paymentId, String orderId, BigDecimal amount,
                                   String mode, String bookingReference) {
            this(paymentId, orderId, orderId, null, true, java.util.List.of("UPI", "CARD", "NET_BANKING", "WALLET"), amount, mode, bookingReference);
        }

        public CreateOrderResponse(Integer paymentId, String orderId, String gatewayOrderId, String razorpayKeyId,
                                   Boolean testMode, java.util.List<String> supportedMethods,
                                   BigDecimal amount, String mode, String bookingReference) {
            this.paymentId = paymentId;
            this.orderId = orderId;
            this.gatewayOrderId = gatewayOrderId;
            this.razorpayKeyId = razorpayKeyId;
            this.testMode = testMode;
            this.supportedMethods = supportedMethods;
            this.amount = amount;
            this.mode = mode;
            this.bookingReference = bookingReference;
        }

        public Integer getPaymentId() { return paymentId; }
        public String getOrderId() { return orderId; }
        public String getGatewayOrderId() { return gatewayOrderId; }
        public String getRazorpayKeyId() { return razorpayKeyId; }
        public Boolean getTestMode() { return testMode; }
        public java.util.List<String> getSupportedMethods() { return supportedMethods; }
        public BigDecimal getAmount() { return amount; }
        public String getCurrency() { return currency; }
        public String getMode() { return mode; }
        public String getBookingReference() { return bookingReference; }
    }

    public static class VerifyPaymentRequest {
        @NotBlank(message = "Order ID is required")
        private String orderId;

        @NotBlank(message = "Outcome is required")
        private String outcome; // SUCCESS, FAILED, CANCELLED

        private String transactionId;
        private String failureReason;
        private String razorpayOrderId;
        private String razorpayPaymentId;
        private String razorpaySignature;

        public String getOrderId() { return orderId; }
        public void setOrderId(String orderId) { this.orderId = orderId; }
        public String getOutcome() { return outcome; }
        public void setOutcome(String outcome) { this.outcome = outcome; }
        public String getTransactionId() { return transactionId; }
        public void setTransactionId(String transactionId) { this.transactionId = transactionId; }
        public String getFailureReason() { return failureReason; }
        public void setFailureReason(String failureReason) { this.failureReason = failureReason; }
        public String getRazorpayOrderId() { return razorpayOrderId; }
        public void setRazorpayOrderId(String razorpayOrderId) { this.razorpayOrderId = razorpayOrderId; }
        public String getRazorpayPaymentId() { return razorpayPaymentId; }
        public void setRazorpayPaymentId(String razorpayPaymentId) { this.razorpayPaymentId = razorpayPaymentId; }
        public String getRazorpaySignature() { return razorpaySignature; }
        public void setRazorpaySignature(String razorpaySignature) { this.razorpaySignature = razorpaySignature; }
    }
}
