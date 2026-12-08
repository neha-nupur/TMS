package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transport_cancellations")
public class TransportCancellation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "transport_booking_id", nullable = false)
    private TransportBooking transportBooking;

    @Column(length = 255)
    private String reason;

    @Column(name = "provider_cancel_ref", length = 100)
    private String providerCancelRef;

    @Column(name = "cancellation_charge", precision = 12, scale = 2)
    private BigDecimal cancellationCharge = BigDecimal.ZERO;

    @Column(name = "refundable_amount", precision = 12, scale = 2)
    private BigDecimal refundableAmount = BigDecimal.ZERO;

    @Column(nullable = false, length = 30)
    private String status = "REQUESTED"; // REQUESTED, CONFIRMED, FAILED

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public TransportBooking getTransportBooking() { return transportBooking; }
    public void setTransportBooking(TransportBooking transportBooking) { this.transportBooking = transportBooking; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getProviderCancelRef() { return providerCancelRef; }
    public void setProviderCancelRef(String providerCancelRef) { this.providerCancelRef = providerCancelRef; }

    public BigDecimal getCancellationCharge() { return cancellationCharge; }
    public void setCancellationCharge(BigDecimal cancellationCharge) { this.cancellationCharge = cancellationCharge; }

    public BigDecimal getRefundableAmount() { return refundableAmount; }
    public void setRefundableAmount(BigDecimal refundableAmount) { this.refundableAmount = refundableAmount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
