package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.*;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.*;
import com.trip.tripmanagement.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/group-trips")
public class GroupTripController {

    private final GroupTripRepository groupTripRepository;
    private final GroupParticipantRepository participantRepository;
    private final DestinationRepository destinationRepository;
    private final TripPlanRepository tripPlanRepository;
    private final AuthService authService;

    public GroupTripController(
            GroupTripRepository groupTripRepository,
            GroupParticipantRepository participantRepository,
            DestinationRepository destinationRepository,
            TripPlanRepository tripPlanRepository,
            AuthService authService) {
        this.groupTripRepository = groupTripRepository;
        this.participantRepository = participantRepository;
        this.destinationRepository = destinationRepository;
        this.tripPlanRepository = tripPlanRepository;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<GroupTrip> createGroupTrip(
            Authentication auth,
            @RequestBody Map<String, Object> payload) {
        User organizer = authService.getAuthenticatedUser(auth.getName());
        String groupName = payload.get("groupName") != null ? payload.get("groupName").toString().trim() : "";
        String tripCategory = payload.get("tripCategory") != null ? payload.get("tripCategory").toString().trim() : "COLLEGE";

        if (groupName.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Group name is required");
        }

        GroupTrip gt = new GroupTrip();
        gt.setOrganizer(organizer);
        gt.setGroupName(groupName);
        gt.setTripCategory(tripCategory.toUpperCase());
        if (payload.get("destinationId") != null) {
            Integer destId = Integer.valueOf(payload.get("destinationId").toString());
            destinationRepository.findById(destId).ifPresent(gt::setDestination);
        }
        if (payload.get("tripPlanId") != null) {
            Integer planId = Integer.valueOf(payload.get("tripPlanId").toString());
            tripPlanRepository.findById(planId).ifPresent(gt::setTripPlan);
        }
        if (payload.get("organizationName") != null) gt.setOrganizationName(payload.get("organizationName").toString());
        if (payload.get("coordinatorName") != null) gt.setCoordinatorName(payload.get("coordinatorName").toString());
        if (payload.get("coordinatorPhone") != null) gt.setCoordinatorPhone(payload.get("coordinatorPhone").toString());
        if (payload.get("startDate") != null && !payload.get("startDate").toString().isBlank()) {
            gt.setStartDate(LocalDate.parse(payload.get("startDate").toString()));
        }
        if (payload.get("endDate") != null && !payload.get("endDate").toString().isBlank()) {
            gt.setEndDate(LocalDate.parse(payload.get("endDate").toString()));
        }
        if (payload.get("expectedParticipants") != null) {
            gt.setExpectedParticipants(Integer.valueOf(payload.get("expectedParticipants").toString()));
        }
        if (payload.get("budgetPerParticipant") != null) {
            gt.setBudgetPerParticipant(new BigDecimal(payload.get("budgetPerParticipant").toString()));
        }
        if (payload.get("specialNotes") != null) gt.setSpecialNotes(payload.get("specialNotes").toString());

        GroupTrip saved = groupTripRepository.save(gt);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public ResponseEntity<List<GroupTrip>> getMyGroupTrips(Authentication auth) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(groupTripRepository.findByOrganizerUserIdOrderByCreatedAtDesc(user.getUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getGroupTrip(Authentication auth, @PathVariable Integer id) {
        User user = authService.getAuthenticatedUser(auth.getName());
        GroupTrip gt = groupTripRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Group trip not found"));

        boolean isOrganizer = gt.getOrganizer().getUserId().equals(user.getUserId());
        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole());

        List<GroupParticipant> participants = participantRepository.findByGroupTripGroupTripId(id);
        List<Map<String, Object>> safeParticipants = participants.stream().map(p -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", p.getId());
            m.put("participantName", p.getParticipantName());
            m.put("role", p.getRole());
            m.put("department", p.getDepartment());
            if (isOrganizer || isAdmin) {
                m.put("paymentStatus", p.getPaymentStatus());
                m.put("amountDue", p.getAmountDue());
            }
            m.put("joinedAt", p.getJoinedAt());
            return m;
        }).toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("groupTrip", gt);
        res.put("participants", safeParticipants);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/invite/{inviteCode}")
    public ResponseEntity<Map<String, Object>> getByInviteCode(@PathVariable String inviteCode) {
        GroupTrip gt = groupTripRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invalid group invite code"));
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("groupTripId", gt.getGroupTripId());
        res.put("groupName", gt.getGroupName());
        res.put("tripCategory", gt.getTripCategory());
        res.put("organizationName", gt.getOrganizationName());
        res.put("destination", gt.getDestination());
        res.put("startDate", gt.getStartDate());
        res.put("endDate", gt.getEndDate());
        res.put("expectedParticipants", gt.getExpectedParticipants());
        res.put("budgetPerParticipant", gt.getBudgetPerParticipant());
        res.put("inviteCode", gt.getInviteCode());
        res.put("status", gt.getStatus());
        return ResponseEntity.ok(res);
    }

    @PostMapping("/{id}/participants")
    public ResponseEntity<GroupParticipant> addParticipant(
            Authentication auth,
            @PathVariable Integer id,
            @RequestBody Map<String, Object> payload) {
        User user = authService.getAuthenticatedUser(auth.getName());
        GroupTrip gt = groupTripRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Group trip not found"));

        String name = payload.get("participantName") != null ? payload.get("participantName").toString().trim() : user.getFullName();
        GroupParticipant gp = new GroupParticipant();
        gp.setGroupTrip(gt);
        gp.setUser(user);
        gp.setParticipantName(name);
        if (payload.get("role") != null) gp.setRole(payload.get("role").toString().toUpperCase());
        if (payload.get("department") != null) gp.setDepartment(payload.get("department").toString());
        if (payload.get("amountDue") != null) gp.setAmountDue(new BigDecimal(payload.get("amountDue").toString()));
        else if (gt.getBudgetPerParticipant() != null) gp.setAmountDue(gt.getBudgetPerParticipant());

        return ResponseEntity.status(HttpStatus.CREATED).body(participantRepository.save(gp));
    }
}
