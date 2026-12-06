package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "trip_plan_transports", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"trip_plan_id", "direction"})
})
public class TripPlanTransport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "trip_plan_id", nullable = false)
    private TripPlan tripPlan;

    @ManyToOne
    @JoinColumn(name = "transport_id", nullable = false)
    private Transport transport;

    private String direction = "OUTBOUND"; // OUTBOUND or RETURN

    private Integer passengers = 1;

    @Column(name = "pickup_location")
    private String pickupLocation;

    @Column(name = "luggage_addon")
    private Boolean luggageAddon = false;

    @Column(name = "unit_price_snapshot")
    private BigDecimal unitPriceSnapshot;

    @Column(name = "total_price_snapshot")
    private BigDecimal totalPriceSnapshot;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public TripPlan getTripPlan() { return tripPlan; }
    public void setTripPlan(TripPlan tripPlan) { this.tripPlan = tripPlan; }

    public Transport getTransport() { return transport; }
    public void setTransport(Transport transport) { this.transport = transport; }

    public String getDirection() { return direction; }
    public void setDirection(String direction) { this.direction = direction; }

    public Integer getPassengers() { return passengers; }
    public void setPassengers(Integer passengers) { this.passengers = passengers; }

    public String getPickupLocation() { return pickupLocation; }
    public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }

    public Boolean getLuggageAddon() { return luggageAddon; }
    public void setLuggageAddon(Boolean luggageAddon) { this.luggageAddon = luggageAddon; }

    public BigDecimal getUnitPriceSnapshot() { return unitPriceSnapshot; }
    public void setUnitPriceSnapshot(BigDecimal unitPriceSnapshot) { this.unitPriceSnapshot = unitPriceSnapshot; }

    public BigDecimal getTotalPriceSnapshot() { return totalPriceSnapshot; }
    public void setTotalPriceSnapshot(BigDecimal totalPriceSnapshot) { this.totalPriceSnapshot = totalPriceSnapshot; }
}
