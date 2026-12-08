package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "transport_providers")
public class TransportProviderConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 50)
    private String code; // IRCTC_PSP, DUFFEL_AIR, SEATSELLER_BUS, SAVAARI_CAB

    @Column(nullable = false, length = 20)
    private String mode; // TRAIN, FLIGHT, BUS, CAB

    @Column(name = "display_name", nullable = false, length = 100)
    private String displayName;

    @Column(nullable = false, length = 30)
    private String environment = "DISABLED"; // DISABLED, SANDBOX, PRODUCTION

    private Boolean enabled = false;

    @Column(nullable = false, length = 40)
    private String status = "AWAITING_CREDENTIALS"; // CONNECTED, AWAITING_CREDENTIALS, AUTHORIZATION_REQUIRED, ERROR

    @Column(name = "authorization_required")
    private Boolean authorizationRequired = false;

    @Column(name = "last_health_check")
    private LocalDateTime lastHealthCheck;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public String getEnvironment() { return environment; }
    public void setEnvironment(String environment) { this.environment = environment; }

    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Boolean getAuthorizationRequired() { return authorizationRequired; }
    public void setAuthorizationRequired(Boolean authorizationRequired) { this.authorizationRequired = authorizationRequired; }

    public LocalDateTime getLastHealthCheck() { return lastHealthCheck; }
    public void setLastHealthCheck(LocalDateTime lastHealthCheck) { this.lastHealthCheck = lastHealthCheck; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
