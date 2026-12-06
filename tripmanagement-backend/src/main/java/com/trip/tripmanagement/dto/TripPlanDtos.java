package com.trip.tripmanagement.dto;

import com.trip.tripmanagement.entity.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class TripPlanDtos {

    public static class TripPlanRequest {
        private Integer destinationId;
        private Integer baseTripId;
        private String planTitle;
        private String tripCategory;
        private String departureCity;
        private LocalDate startDate;
        private LocalDate endDate;

        @Min(value = 1, message = "At least 1 adult is required")
        private Integer adults = 1;

        @Min(value = 0, message = "Children count cannot be negative")
        private Integer children = 0;

        @Min(value = 0, message = "Infants count cannot be negative")
        private Integer infants = 0;

        private String budgetRange;
        private String categoryDetails;
        private Boolean skipHotel;
        private Boolean skipDining;
        private Boolean skipActivities;
        private Boolean skipTransport;
        private String status;

        public Integer getDestinationId() { return destinationId; }
        public void setDestinationId(Integer destinationId) { this.destinationId = destinationId; }
        public Integer getBaseTripId() { return baseTripId; }
        public void setBaseTripId(Integer baseTripId) { this.baseTripId = baseTripId; }
        public String getPlanTitle() { return planTitle; }
        public void setPlanTitle(String planTitle) { this.planTitle = planTitle; }
        public String getTripCategory() { return tripCategory; }
        public void setTripCategory(String tripCategory) { this.tripCategory = tripCategory; }
        public String getDepartureCity() { return departureCity; }
        public void setDepartureCity(String departureCity) { this.departureCity = departureCity; }
        public LocalDate getStartDate() { return startDate; }
        public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
        public LocalDate getEndDate() { return endDate; }
        public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
        public Integer getAdults() { return adults; }
        public void setAdults(Integer adults) { this.adults = adults; }
        public Integer getChildren() { return children; }
        public void setChildren(Integer children) { this.children = children; }
        public Integer getInfants() { return infants; }
        public void setInfants(Integer infants) { this.infants = infants; }
        public String getBudgetRange() { return budgetRange; }
        public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }
        public String getCategoryDetails() { return categoryDetails; }
        public void setCategoryDetails(String categoryDetails) { this.categoryDetails = categoryDetails; }
        public Boolean getSkipHotel() { return skipHotel; }
        public void setSkipHotel(Boolean skipHotel) { this.skipHotel = skipHotel; }
        public Boolean getSkipDining() { return skipDining; }
        public void setSkipDining(Boolean skipDining) { this.skipDining = skipDining; }
        public Boolean getSkipActivities() { return skipActivities; }
        public void setSkipActivities(Boolean skipActivities) { this.skipActivities = skipActivities; }
        public Boolean getSkipTransport() { return skipTransport; }
        public void setSkipTransport(Boolean skipTransport) { this.skipTransport = skipTransport; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class SelectHotelRequest {
        @NotNull(message = "Hotel ID is required")
        private Integer hotelId;
        private String roomType = "STANDARD";
        @Min(1)
        private Integer rooms = 1;
        @Min(1)
        private Integer nights = 1;
        private Boolean airportPickup = false;

        public Integer getHotelId() { return hotelId; }
        public void setHotelId(Integer hotelId) { this.hotelId = hotelId; }
        public String getRoomType() { return roomType; }
        public void setRoomType(String roomType) { this.roomType = roomType; }
        public Integer getRooms() { return rooms; }
        public void setRooms(Integer rooms) { this.rooms = rooms; }
        public Integer getNights() { return nights; }
        public void setNights(Integer nights) { this.nights = nights; }
        public Boolean getAirportPickup() { return airportPickup; }
        public void setAirportPickup(Boolean airportPickup) { this.airportPickup = airportPickup; }
    }

    public static class SelectDiningRequest {
        @NotNull(message = "Food ID is required")
        private Integer foodId;
        private String mealPlan = "STANDARD";
        @Min(1)
        private Integer mealCount = 1;
        @Min(1)
        private Integer peopleCount = 1;
        private String dietaryPreference;

        public Integer getFoodId() { return foodId; }
        public void setFoodId(Integer foodId) { this.foodId = foodId; }
        public String getMealPlan() { return mealPlan; }
        public void setMealPlan(String mealPlan) { this.mealPlan = mealPlan; }
        public Integer getMealCount() { return mealCount; }
        public void setMealCount(Integer mealCount) { this.mealCount = mealCount; }
        public Integer getPeopleCount() { return peopleCount; }
        public void setPeopleCount(Integer peopleCount) { this.peopleCount = peopleCount; }
        public String getDietaryPreference() { return dietaryPreference; }
        public void setDietaryPreference(String dietaryPreference) { this.dietaryPreference = dietaryPreference; }
    }

    public static class SelectActivityRequest {
        @NotNull(message = "Activity ID is required")
        private Integer activityId;
        private LocalDate activityDate;
        private String timeSlot = "MORNING";
        @Min(1)
        private Integer participants = 1;

        public Integer getActivityId() { return activityId; }
        public void setActivityId(Integer activityId) { this.activityId = activityId; }
        public LocalDate getActivityDate() { return activityDate; }
        public void setActivityDate(LocalDate activityDate) { this.activityDate = activityDate; }
        public String getTimeSlot() { return timeSlot; }
        public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }
        public Integer getParticipants() { return participants; }
        public void setParticipants(Integer participants) { this.participants = participants; }
    }

    public static class SelectTransportRequest {
        @NotNull(message = "Transport ID is required")
        private Integer transportId;
        private String direction = "OUTBOUND";
        @Min(1)
        private Integer passengers = 1;
        private String pickupLocation;
        private Boolean luggageAddon = false;

        public Integer getTransportId() { return transportId; }
        public void setTransportId(Integer transportId) { this.transportId = transportId; }
        public String getDirection() { return direction; }
        public void setDirection(String direction) { this.direction = direction; }
        public Integer getPassengers() { return passengers; }
        public void setPassengers(Integer passengers) { this.passengers = passengers; }
        public String getPickupLocation() { return pickupLocation; }
        public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }
        public Boolean getLuggageAddon() { return luggageAddon; }
        public void setLuggageAddon(Boolean luggageAddon) { this.luggageAddon = luggageAddon; }
    }

    public static class PriceSummaryResponse {
        private BigDecimal baseAmount;
        private BigDecimal accommodationAmount;
        private BigDecimal diningAmount;
        private BigDecimal activityAmount;
        private BigDecimal transportAmount;
        private BigDecimal subtotal;
        private BigDecimal taxAmount;
        private BigDecimal discountAmount;
        private BigDecimal grandTotal;

        public PriceSummaryResponse(BigDecimal baseAmount, BigDecimal accommodationAmount,
                                    BigDecimal diningAmount, BigDecimal activityAmount,
                                    BigDecimal transportAmount, BigDecimal subtotal,
                                    BigDecimal taxAmount, BigDecimal discountAmount, BigDecimal grandTotal) {
            this.baseAmount = baseAmount;
            this.accommodationAmount = accommodationAmount;
            this.diningAmount = diningAmount;
            this.activityAmount = activityAmount;
            this.transportAmount = transportAmount;
            this.subtotal = subtotal;
            this.taxAmount = taxAmount;
            this.discountAmount = discountAmount;
            this.grandTotal = grandTotal;
        }

        public BigDecimal getBaseAmount() { return baseAmount; }
        public BigDecimal getAccommodationAmount() { return accommodationAmount; }
        public BigDecimal getDiningAmount() { return diningAmount; }
        public BigDecimal getActivityAmount() { return activityAmount; }
        public BigDecimal getTransportAmount() { return transportAmount; }
        public BigDecimal getSubtotal() { return subtotal; }
        public BigDecimal getTaxAmount() { return taxAmount; }
        public BigDecimal getDiscountAmount() { return discountAmount; }
        public BigDecimal getGrandTotal() { return grandTotal; }
    }

    public static class TripPlanDetailResponse {
        private TripPlan plan;
        private List<TripPlanHotel> hotels;
        private List<TripPlanDining> dining;
        private List<TripPlanActivity> activities;
        private List<TripPlanTransport> transports;
        private PriceSummaryResponse priceSummary;

        public TripPlanDetailResponse(TripPlan plan, List<TripPlanHotel> hotels,
                                      List<TripPlanDining> dining, List<TripPlanActivity> activities,
                                      List<TripPlanTransport> transports, PriceSummaryResponse priceSummary) {
            this.plan = plan;
            this.hotels = hotels;
            this.dining = dining;
            this.activities = activities;
            this.transports = transports;
            this.priceSummary = priceSummary;
        }

        public TripPlan getPlan() { return plan; }
        public List<TripPlanHotel> getHotels() { return hotels; }
        public List<TripPlanDining> getDining() { return dining; }
        public List<TripPlanActivity> getActivities() { return activities; }
        public List<TripPlanTransport> getTransports() { return transports; }
        public PriceSummaryResponse getPriceSummary() { return priceSummary; }
    }
}
