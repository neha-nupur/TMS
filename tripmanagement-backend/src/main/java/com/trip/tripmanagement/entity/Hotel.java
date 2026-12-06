package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "hotel")
public class Hotel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "hotel_id")
    private Integer hotelId;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    private Trip trip;

    @Column(name = "hotel_name")
    private String hotelName;

    private String city;

    private String address;

    @Column(name = "star_rating")
    private Integer starRating;

    @Column(name = "cost_per_night")
    private BigDecimal costPerNight;

    @Column(name = "total_days")
    private Integer totalDays;

    @Column(name = "total_hotel_cost")
    private BigDecimal totalHotelCost;

    @ManyToOne
    @JoinColumn(name = "destination_id")
    private Destination destination;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "hotel_type")
    private String hotelType;

    @Column(columnDefinition = "TEXT")
    private String amenities;

    @Column(name = "room_types", columnDefinition = "TEXT")
    private String roomTypes;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    private BigDecimal rating;

    @Column(name = "available_rooms")
    private Integer availableRooms;

    private Boolean active = true;

    // -------- getters & setters --------

    public Integer getHotelId() {
        return hotelId;
    }

    public void setHotelId(Integer hotelId) {
        this.hotelId = hotelId;
    }

    public Trip getTrip() {
        return trip;
    }

    public void setTrip(Trip trip) {
        this.trip = trip;
    }

    public String getHotelName() {
        return hotelName;
    }

    public void setHotelName(String hotelName) {
        this.hotelName = hotelName;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public Integer getStarRating() {
        return starRating;
    }

    public void setStarRating(Integer starRating) {
        this.starRating = starRating;
    }

    public BigDecimal getCostPerNight() {
        return costPerNight;
    }

    public void setCostPerNight(BigDecimal costPerNight) {
        this.costPerNight = costPerNight;
    }

    public Integer getTotalDays() {
        return totalDays;
    }

    public void setTotalDays(Integer totalDays) {
        this.totalDays = totalDays;
    }

    public BigDecimal getTotalHotelCost() {
        return totalHotelCost;
    }

    public void setTotalHotelCost(BigDecimal totalHotelCost) {
        this.totalHotelCost = totalHotelCost;
    }

    public Destination getDestination() { return destination; }
    public void setDestination(Destination destination) { this.destination = destination; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getHotelType() { return hotelType; }
    public void setHotelType(String hotelType) { this.hotelType = hotelType; }

    public String getAmenities() { return amenities; }
    public void setAmenities(String amenities) { this.amenities = amenities; }

    public String getRoomTypes() { return roomTypes; }
    public void setRoomTypes(String roomTypes) { this.roomTypes = roomTypes; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }

    public Integer getAvailableRooms() { return availableRooms; }
    public void setAvailableRooms(Integer availableRooms) { this.availableRooms = availableRooms; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
