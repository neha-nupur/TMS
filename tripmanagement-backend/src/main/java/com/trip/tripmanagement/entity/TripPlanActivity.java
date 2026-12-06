package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "trip_plan_activities", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"trip_plan_id", "activity_id"})
})
public class TripPlanActivity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "trip_plan_id", nullable = false)
    private TripPlan tripPlan;

    @ManyToOne
    @JoinColumn(name = "activity_id", nullable = false)
    private Activity activity;

    @Column(name = "activity_date")
    private LocalDate activityDate;

    @Column(name = "time_slot")
    private String timeSlot = "MORNING";

    private Integer participants = 1;

    @Column(name = "unit_price_snapshot")
    private BigDecimal unitPriceSnapshot;

    @Column(name = "total_price_snapshot")
    private BigDecimal totalPriceSnapshot;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public TripPlan getTripPlan() { return tripPlan; }
    public void setTripPlan(TripPlan tripPlan) { this.tripPlan = tripPlan; }

    public Activity getActivity() { return activity; }
    public void setActivity(Activity activity) { this.activity = activity; }

    public LocalDate getActivityDate() { return activityDate; }
    public void setActivityDate(LocalDate activityDate) { this.activityDate = activityDate; }

    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

    public Integer getParticipants() { return participants; }
    public void setParticipants(Integer participants) { this.participants = participants; }

    public BigDecimal getUnitPriceSnapshot() { return unitPriceSnapshot; }
    public void setUnitPriceSnapshot(BigDecimal unitPriceSnapshot) { this.unitPriceSnapshot = unitPriceSnapshot; }

    public BigDecimal getTotalPriceSnapshot() { return totalPriceSnapshot; }
    public void setTotalPriceSnapshot(BigDecimal totalPriceSnapshot) { this.totalPriceSnapshot = totalPriceSnapshot; }
}
