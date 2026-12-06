package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "trip_plan_hotels", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"trip_plan_id", "hotel_id"})
})
public class TripPlanHotel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "trip_plan_id", nullable = false)
    private TripPlan tripPlan;

    @ManyToOne
    @JoinColumn(name = "hotel_id", nullable = false)
    private Hotel hotel;

    @Column(name = "room_type")
    private String roomType = "STANDARD";

    private Integer rooms = 1;
    private Integer nights = 1;

    @Column(name = "airport_pickup")
    private Boolean airportPickup = false;

    @Column(name = "price_per_night_snapshot")
    private BigDecimal pricePerNightSnapshot;

    @Column(name = "total_price_snapshot")
    private BigDecimal totalPriceSnapshot;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public TripPlan getTripPlan() { return tripPlan; }
    public void setTripPlan(TripPlan tripPlan) { this.tripPlan = tripPlan; }

    public Hotel getHotel() { return hotel; }
    public void setHotel(Hotel hotel) { this.hotel = hotel; }

    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public Integer getRooms() { return rooms; }
    public void setRooms(Integer rooms) { this.rooms = rooms; }

    public Integer getNights() { return nights; }
    public void setNights(Integer nights) { this.nights = nights; }

    public Boolean getAirportPickup() { return airportPickup; }
    public void setAirportPickup(Boolean airportPickup) { this.airportPickup = airportPickup; }

    public BigDecimal getPricePerNightSnapshot() { return pricePerNightSnapshot; }
    public void setPricePerNightSnapshot(BigDecimal pricePerNightSnapshot) { this.pricePerNightSnapshot = pricePerNightSnapshot; }

    public BigDecimal getTotalPriceSnapshot() { return totalPriceSnapshot; }
    public void setTotalPriceSnapshot(BigDecimal totalPriceSnapshot) { this.totalPriceSnapshot = totalPriceSnapshot; }
}
