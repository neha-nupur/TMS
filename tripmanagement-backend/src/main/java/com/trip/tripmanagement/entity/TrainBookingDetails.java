package com.trip.tripmanagement.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "train_booking_details")
public class TrainBookingDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "transport_booking_id", nullable = false, unique = true)
    private TransportBooking transportBooking;

    @Column(name = "train_number", nullable = false, length = 20)
    private String trainNumber;

    @Column(name = "train_name", nullable = false, length = 120)
    private String trainName;

    @Column(name = "boarding_station_code", length = 20)
    private String boardingStationCode;

    @Column(name = "boarding_station_name", length = 120)
    private String boardingStationName;

    @Column(name = "destination_station_code", length = 20)
    private String destinationStationCode;

    @Column(name = "destination_station_name", length = 120)
    private String destinationStationName;

    @Column(name = "travel_class", length = 20)
    private String travelClass; // 1A, 2A, 3A, 3E, SL, CC, EC, 2S

    @Column(length = 30)
    private String quota; // GN, TQ, LD, SS

    @Column(name = "availability_status", length = 40)
    private String availabilityStatus; // AVAILABLE, RAC, WAITLIST, REGRET, NOT_AVAILABLE, UNKNOWN

    @Column(name = "departure_time", length = 40)
    private String departureTime;

    @Column(name = "arrival_time", length = 40)
    private String arrivalTime;

    @Column(length = 40)
    private String duration;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public TransportBooking getTransportBooking() { return transportBooking; }
    public void setTransportBooking(TransportBooking transportBooking) { this.transportBooking = transportBooking; }

    public String getTrainNumber() { return trainNumber; }
    public void setTrainNumber(String trainNumber) { this.trainNumber = trainNumber; }

    public String getTrainName() { return trainName; }
    public void setTrainName(String trainName) { this.trainName = trainName; }

    public String getBoardingStationCode() { return boardingStationCode; }
    public void setBoardingStationCode(String boardingStationCode) { this.boardingStationCode = boardingStationCode; }

    public String getBoardingStationName() { return boardingStationName; }
    public void setBoardingStationName(String boardingStationName) { this.boardingStationName = boardingStationName; }

    public String getDestinationStationCode() { return destinationStationCode; }
    public void setDestinationStationCode(String destinationStationCode) { this.destinationStationCode = destinationStationCode; }

    public String getDestinationStationName() { return destinationStationName; }
    public void setDestinationStationName(String destinationStationName) { this.destinationStationName = destinationStationName; }

    public String getTravelClass() { return travelClass; }
    public void setTravelClass(String travelClass) { this.travelClass = travelClass; }

    public String getQuota() { return quota; }
    public void setQuota(String quota) { this.quota = quota; }

    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }

    public String getDepartureTime() { return departureTime; }
    public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }

    public String getArrivalTime() { return arrivalTime; }
    public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }
}
