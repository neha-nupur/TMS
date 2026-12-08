package com.trip.tripmanagement.dto;

import com.trip.tripmanagement.entity.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.Map;

public class BookingDtos {

    public static class TravelerInput {
        @NotBlank(message = "Traveler name is required")
        private String fullName;
        private Integer age;
        private String gender;
        private String phone;
        private String travelerType = "ADULT";

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getTravelerType() { return travelerType; }
        public void setTravelerType(String travelerType) { this.travelerType = travelerType; }
    }

    public static class CreateBookingFromPlanRequest {
        @NotNull(message = "Trip Plan ID is required")
        private Integer tripPlanId;

        @NotBlank(message = "Contact name is required")
        private String contactName;

        @NotBlank(message = "Contact email is required")
        @Email(message = "Valid contact email is required")
        private String contactEmail;

        @NotBlank(message = "Contact phone is required")
        private String contactPhone;

        private String emergencyContact;
        private String specialRequests;
        private List<TravelerInput> travelers;

        public Integer getTripPlanId() { return tripPlanId; }
        public void setTripPlanId(Integer tripPlanId) { this.tripPlanId = tripPlanId; }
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
        public List<TravelerInput> getTravelers() { return travelers; }
        public void setTravelers(List<TravelerInput> travelers) { this.travelers = travelers; }
    }

    public static class CancelBookingRequest {
        private String reason;
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class BookingDetailResponse {
        private Booking booking;
        private List<BookingTraveler> travelers;
        private List<TripPlanHotel> hotels;
        private List<TripPlanDining> dining;
        private List<TripPlanActivity> activities;
        private List<TripPlanTransport> transports;
        private List<Payment> payments;
        private Map<String, String> serviceStatuses;

        public BookingDetailResponse(Booking booking, List<BookingTraveler> travelers,
                                     List<TripPlanHotel> hotels, List<TripPlanDining> dining,
                                     List<TripPlanActivity> activities, List<TripPlanTransport> transports,
                                     List<Payment> payments, Map<String, String> serviceStatuses) {
            this.booking = booking;
            this.travelers = travelers;
            this.hotels = hotels;
            this.dining = dining;
            this.activities = activities;
            this.transports = transports;
            this.payments = payments;
            this.serviceStatuses = serviceStatuses;
        }

        public Booking getBooking() { return booking; }
        public List<BookingTraveler> getTravelers() { return travelers; }
        public List<TripPlanHotel> getHotels() { return hotels; }
        public List<TripPlanDining> getDining() { return dining; }
        public List<TripPlanActivity> getActivities() { return activities; }
        public List<TripPlanTransport> getTransports() { return transports; }
        public List<Payment> getPayments() { return payments; }
        public Map<String, String> getServiceStatuses() { return serviceStatuses; }
    }
}
