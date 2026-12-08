package com.trip.tripmanagement.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "cab_booking_details")
public class CabBookingDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "transport_booking_id", nullable = false, unique = true)
    private TransportBooking transportBooking;

    @Column(name = "ride_type", length = 40)
    private String rideType; // AIRPORT_TRANSFER, LOCAL_CITY, OUTSTATION_ONE_WAY, OUTSTATION_ROUND_TRIP, HOURLY_RENTAL

    @Column(name = "vehicle_category", length = 40)
    private String vehicleCategory; // HATCHBACK, SEDAN, SUV, PREMIUM_SUV, LUXURY, TEMPO_TRAVELLER, MINI_BUS

    @Column(name = "pickup_address", length = 250)
    private String pickupAddress;

    @Column(name = "drop_address", length = 250)
    private String dropAddress;

    @Column(name = "pickup_time", length = 40)
    private String pickupTime;

    @Column(name = "fare_type", length = 30)
    private String fareType = "ESTIMATED"; // ESTIMATED or CONFIRMED_QUOTATION

    @Column(name = "driver_name", length = 100)
    private String driverName;

    @Column(name = "vehicle_number", length = 40)
    private String vehicleNumber;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public TransportBooking getTransportBooking() { return transportBooking; }
    public void setTransportBooking(TransportBooking transportBooking) { this.transportBooking = transportBooking; }

    public String getRideType() { return rideType; }
    public void setRideType(String rideType) { this.rideType = rideType; }

    public String getVehicleCategory() { return vehicleCategory; }
    public void setVehicleCategory(String vehicleCategory) { this.vehicleCategory = vehicleCategory; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public String getDropAddress() { return dropAddress; }
    public void setDropAddress(String dropAddress) { this.dropAddress = dropAddress; }

    public String getPickupTime() { return pickupTime; }
    public void setPickupTime(String pickupTime) { this.pickupTime = pickupTime; }

    public String getFareType() { return fareType; }
    public void setFareType(String fareType) { this.fareType = fareType; }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }
}
