package com.trip.tripmanagement.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "transport_passengers")
public class TransportPassenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "transport_booking_id", nullable = false)
    private TransportBooking transportBooking;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    private Integer age;

    @Column(length = 20)
    private String gender;

    @Column(name = "passenger_type", length = 20)
    private String passengerType = "ADULT"; // ADULT, CHILD, INFANT, SENIOR

    @Column(name = "berth_preference", length = 30)
    private String berthPreference; // LOWER, UPPER, MIDDLE, SIDE_LOWER, SIDE_UPPER, NO_PREFERENCE

    @Column(name = "seat_number", length = 20)
    private String seatNumber;

    @Column(name = "meal_preference", length = 40)
    private String mealPreference;

    @Column(name = "baggage_addon", length = 60)
    private String baggageAddon;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public TransportBooking getTransportBooking() { return transportBooking; }
    public void setTransportBooking(TransportBooking transportBooking) { this.transportBooking = transportBooking; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getPassengerType() { return passengerType; }
    public void setPassengerType(String passengerType) { this.passengerType = passengerType; }

    public String getBerthPreference() { return berthPreference; }
    public void setBerthPreference(String berthPreference) { this.berthPreference = berthPreference; }

    public String getSeatNumber() { return seatNumber; }
    public void setSeatNumber(String seatNumber) { this.seatNumber = seatNumber; }

    public String getMealPreference() { return mealPreference; }
    public void setMealPreference(String mealPreference) { this.mealPreference = mealPreference; }

    public String getBaggageAddon() { return baggageAddon; }
    public void setBaggageAddon(String baggageAddon) { this.baggageAddon = baggageAddon; }
}
