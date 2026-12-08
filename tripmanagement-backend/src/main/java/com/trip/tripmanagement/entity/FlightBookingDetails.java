package com.trip.tripmanagement.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "flight_booking_details")
public class FlightBookingDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "transport_booking_id", nullable = false, unique = true)
    private TransportBooking transportBooking;

    @Column(name = "airline_name", length = 100)
    private String airlineName;

    @Column(name = "airline_code", length = 20)
    private String airlineCode;

    @Column(name = "flight_number", length = 30)
    private String flightNumber;

    @Column(name = "cabin_class", length = 30)
    private String cabinClass;

    @Column(name = "trip_type", length = 20)
    private String tripType; // ONE_WAY, ROUND_TRIP, MULTI_CITY

    private Integer stops = 0;

    @Column(name = "baggage_allowance", length = 120)
    private String baggageAllowance;

    private Boolean refundable = false;

    @Column(name = "departure_time", length = 50)
    private String departureTime;

    @Column(name = "arrival_time", length = 50)
    private String arrivalTime;

    @Column(length = 40)
    private String duration;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public TransportBooking getTransportBooking() { return transportBooking; }
    public void setTransportBooking(TransportBooking transportBooking) { this.transportBooking = transportBooking; }

    public String getAirlineName() { return airlineName; }
    public void setAirlineName(String airlineName) { this.airlineName = airlineName; }

    public String getAirlineCode() { return airlineCode; }
    public void setAirlineCode(String airlineCode) { this.airlineCode = airlineCode; }

    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }

    public String getCabinClass() { return cabinClass; }
    public void setCabinClass(String cabinClass) { this.cabinClass = cabinClass; }

    public String getTripType() { return tripType; }
    public void setTripType(String tripType) { this.tripType = tripType; }

    public Integer getStops() { return stops; }
    public void setStops(Integer stops) { this.stops = stops; }

    public String getBaggageAllowance() { return baggageAllowance; }
    public void setBaggageAllowance(String baggageAllowance) { this.baggageAllowance = baggageAllowance; }

    public Boolean getRefundable() { return refundable; }
    public void setRefundable(Boolean refundable) { this.refundable = refundable; }

    public String getDepartureTime() { return departureTime; }
    public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }

    public String getArrivalTime() { return arrivalTime; }
    public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }
}
