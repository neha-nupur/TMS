package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "group_trips")
public class GroupTrip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "group_trip_id")
    private Integer groupTripId;

    @ManyToOne
    @JoinColumn(name = "organizer_user_id", nullable = false)
    private User organizer;

    @ManyToOne
    @JoinColumn(name = "destination_id")
    private Destination destination;

    @OneToOne
    @JoinColumn(name = "trip_plan_id")
    private TripPlan tripPlan;

    @Column(name = "group_name", nullable = false)
    private String groupName;

    @Column(name = "trip_category", nullable = false)
    private String tripCategory; // SCHOOL, COLLEGE, CORPORATE, FAMILY, FRIENDS, SENIOR

    @Column(name = "organization_name")
    private String organizationName;

    @Column(name = "coordinator_name")
    private String coordinatorName;

    @Column(name = "coordinator_phone")
    private String coordinatorPhone;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "expected_participants")
    private Integer expectedParticipants;

    @Column(name = "budget_per_participant")
    private BigDecimal budgetPerParticipant;

    @Column(name = "special_notes", columnDefinition = "TEXT")
    private String specialNotes;

    @Column(name = "invite_code", unique = true)
    private String inviteCode;

    private String status = "PLANNING"; // PLANNING, CONFIRMED, CANCELLED

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (inviteCode == null) {
            inviteCode = "GRP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        }
        if (status == null) status = "PLANNING";
    }

    public Integer getGroupTripId() { return groupTripId; }
    public void setGroupTripId(Integer groupTripId) { this.groupTripId = groupTripId; }

    public User getOrganizer() { return organizer; }
    public void setOrganizer(User organizer) { this.organizer = organizer; }

    public Destination getDestination() { return destination; }
    public void setDestination(Destination destination) { this.destination = destination; }

    public TripPlan getTripPlan() { return tripPlan; }
    public void setTripPlan(TripPlan tripPlan) { this.tripPlan = tripPlan; }

    public String getGroupName() { return groupName; }
    public void setGroupName(String groupName) { this.groupName = groupName; }

    public String getTripCategory() { return tripCategory; }
    public void setTripCategory(String tripCategory) { this.tripCategory = tripCategory; }

    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public String getCoordinatorName() { return coordinatorName; }
    public void setCoordinatorName(String coordinatorName) { this.coordinatorName = coordinatorName; }

    public String getCoordinatorPhone() { return coordinatorPhone; }
    public void setCoordinatorPhone(String coordinatorPhone) { this.coordinatorPhone = coordinatorPhone; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public Integer getExpectedParticipants() { return expectedParticipants; }
    public void setExpectedParticipants(Integer expectedParticipants) { this.expectedParticipants = expectedParticipants; }

    public BigDecimal getBudgetPerParticipant() { return budgetPerParticipant; }
    public void setBudgetPerParticipant(BigDecimal budgetPerParticipant) { this.budgetPerParticipant = budgetPerParticipant; }

    public String getSpecialNotes() { return specialNotes; }
    public void setSpecialNotes(String specialNotes) { this.specialNotes = specialNotes; }

    public String getInviteCode() { return inviteCode; }
    public void setInviteCode(String inviteCode) { this.inviteCode = inviteCode; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
