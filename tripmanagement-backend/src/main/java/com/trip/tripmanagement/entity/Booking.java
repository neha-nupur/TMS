package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonFormat;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booking_id")
    private Integer bookingId;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    private Trip trip;

    @Column(name = "booking_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate bookingDate;

    @Column(name = "booking_status")
    private String bookingStatus;

    @ManyToOne
    @JoinColumn(name = "trip_plan_id")
    private TripPlan tripPlan;

    @Column(name = "booking_reference", unique = true)
    private String bookingReference;

    @Column(name = "contact_name")
    private String contactName;

    @Column(name = "contact_email")
    private String contactEmail;

    @Column(name = "contact_phone")
    private String contactPhone;

    @Column(name = "emergency_contact")
    private String emergencyContact;

    @Column(name = "special_requests", columnDefinition = "TEXT")
    private String specialRequests;

    @Column(name = "base_amount")
    private java.math.BigDecimal baseAmount;

    @Column(name = "accommodation_amount")
    private java.math.BigDecimal accommodationAmount;

    @Column(name = "dining_amount")
    private java.math.BigDecimal diningAmount;

    @Column(name = "activity_amount")
    private java.math.BigDecimal activityAmount;

    @Column(name = "transport_amount")
    private java.math.BigDecimal transportAmount;

    @Column(name = "tax_amount")
    private java.math.BigDecimal taxAmount;

    @Column(name = "discount_amount")
    private java.math.BigDecimal discountAmount;

    @Column(name = "total_amount")
    private java.math.BigDecimal totalAmount;

    @Column(name = "payment_status")
    private String paymentStatus;

    @Column(name = "cancellation_reason", columnDefinition = "TEXT")
    private String cancellationReason;

    @Column(name = "cancelled_at")
    private java.time.LocalDateTime cancelledAt;

    @Column(name = "created_at")
    private java.time.LocalDateTime createdAt;

    // getters & setters

    public Integer getBookingId() {
        return bookingId;
    }

    public void setBookingId(Integer bookingId) {
        this.bookingId = bookingId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Trip getTrip() {
        return trip;
    }

    public void setTrip(Trip trip) {
        this.trip = trip;
    }

    public LocalDate getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(LocalDate bookingDate) {
        this.bookingDate = bookingDate;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(String bookingStatus) {
        this.bookingStatus = bookingStatus;
    }

    public TripPlan getTripPlan() { return tripPlan; }
    public void setTripPlan(TripPlan tripPlan) { this.tripPlan = tripPlan; }

    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }

    public String getContactName() { return contactName; }
    public void setContactName(String contactName) { this.contactName = contactName; }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }

    public String getSpecialRequests() { return specialRequests; }
    public void setSpecialRequests(String specialRequests) { this.specialRequests = specialRequests; }

    public java.math.BigDecimal getBaseAmount() { return baseAmount; }
    public void setBaseAmount(java.math.BigDecimal baseAmount) { this.baseAmount = baseAmount; }

    public java.math.BigDecimal getAccommodationAmount() { return accommodationAmount; }
    public void setAccommodationAmount(java.math.BigDecimal accommodationAmount) { this.accommodationAmount = accommodationAmount; }

    public java.math.BigDecimal getDiningAmount() { return diningAmount; }
    public void setDiningAmount(java.math.BigDecimal diningAmount) { this.diningAmount = diningAmount; }

    public java.math.BigDecimal getActivityAmount() { return activityAmount; }
    public void setActivityAmount(java.math.BigDecimal activityAmount) { this.activityAmount = activityAmount; }

    public java.math.BigDecimal getTransportAmount() { return transportAmount; }
    public void setTransportAmount(java.math.BigDecimal transportAmount) { this.transportAmount = transportAmount; }

    public java.math.BigDecimal getTaxAmount() { return taxAmount; }
    public void setTaxAmount(java.math.BigDecimal taxAmount) { this.taxAmount = taxAmount; }

    public java.math.BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(java.math.BigDecimal discountAmount) { this.discountAmount = discountAmount; }

    public java.math.BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(java.math.BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }

    public java.time.LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(java.time.LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }

    public java.time.LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDateTime createdAt) { this.createdAt = createdAt; }
}
