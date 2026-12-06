package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "food")
public class Food {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "food_id")
    private Integer foodId;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    private Trip trip;

    @Column(name = "food_type")
    private String foodType;

    @Column(name = "restaurant_name")
    private String restaurantName;

    @Column(name = "meal_date")
    private LocalDate mealDate;

    @Column(name = "cuisine_type")
    private String cuisineType;

    private BigDecimal cost;

    @ManyToOne
    @JoinColumn(name = "destination_id")
    private Destination destination;

    private String city;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Boolean vegetarian = true;

    @Column(name = "jain_available")
    private Boolean jainAvailable = false;

    @Column(name = "meal_plan")
    private String mealPlan;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "dining_times")
    private String diningTimes;

    private Boolean active = true;

    // -------- getters & setters --------

    public Integer getFoodId() {
        return foodId;
    }

    public void setFoodId(Integer foodId) {
        this.foodId = foodId;
    }

    public Trip getTrip() {
        return trip;
    }

    public void setTrip(Trip trip) {
        this.trip = trip;
    }

    public String getFoodType() {
        return foodType;
    }

    public void setFoodType(String foodType) {
        this.foodType = foodType;
    }

    public String getRestaurantName() {
        return restaurantName;
    }

    public void setRestaurantName(String restaurantName) {
        this.restaurantName = restaurantName;
    }

    public LocalDate getMealDate() {
        return mealDate;
    }

    public void setMealDate(LocalDate mealDate) {
        this.mealDate = mealDate;
    }

    public String getCuisineType() {
        return cuisineType;
    }

    public void setCuisineType(String cuisineType) {
        this.cuisineType = cuisineType;
    }

    public BigDecimal getCost() {
        return cost;
    }

    public void setCost(BigDecimal cost) {
        this.cost = cost;
    }

    public Destination getDestination() { return destination; }
    public void setDestination(Destination destination) { this.destination = destination; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Boolean getVegetarian() { return vegetarian; }
    public void setVegetarian(Boolean vegetarian) { this.vegetarian = vegetarian; }

    public Boolean getJainAvailable() { return jainAvailable; }
    public void setJainAvailable(Boolean jainAvailable) { this.jainAvailable = jainAvailable; }

    public String getMealPlan() { return mealPlan; }
    public void setMealPlan(String mealPlan) { this.mealPlan = mealPlan; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getDiningTimes() { return diningTimes; }
    public void setDiningTimes(String diningTimes) { this.diningTimes = diningTimes; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
