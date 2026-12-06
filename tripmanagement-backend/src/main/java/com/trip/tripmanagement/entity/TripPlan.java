package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "trip_plans")
public class TripPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "trip_plan_id")
    private Integer tripPlanId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "destination_id")
    private Destination destination;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    private Trip baseTrip;

    @Column(name = "plan_title")
    private String planTitle;

    @Column(name = "trip_category")
    private String tripCategory;

    @Column(name = "departure_city")
    private String departureCity;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    private Integer adults = 1;
    private Integer children = 0;
    private Integer infants = 0;

    @Column(name = "budget_range")
    private String budgetRange;

    @Column(name = "category_details", columnDefinition = "TEXT")
    private String categoryDetails;

    @Column(name = "skip_hotel")
    private Boolean skipHotel = false;

    @Column(name = "skip_dining")
    private Boolean skipDining = false;

    @Column(name = "skip_activities")
    private Boolean skipActivities = false;

    @Column(name = "skip_transport")
    private Boolean skipTransport = false;

    @Column(name = "base_package_price")
    private BigDecimal basePackagePrice = BigDecimal.ZERO;

    private String status = "DRAFT"; // DRAFT, SAVED, BOOKED

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (status == null) status = "DRAFT";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Integer getTripPlanId() { return tripPlanId; }
    public void setTripPlanId(Integer tripPlanId) { this.tripPlanId = tripPlanId; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Destination getDestination() { return destination; }
    public void setDestination(Destination destination) { this.destination = destination; }

    public Trip getBaseTrip() { return baseTrip; }
    public void setBaseTrip(Trip baseTrip) { this.baseTrip = baseTrip; }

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

    public BigDecimal getBasePackagePrice() { return basePackagePrice; }
    public void setBasePackagePrice(BigDecimal basePackagePrice) { this.basePackagePrice = basePackagePrice; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
