package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.dto.TripPlanDtos.*;
import com.trip.tripmanagement.service.TripPlanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trip-plans")
public class TripPlanController {

    private final TripPlanService tripPlanService;

    public TripPlanController(TripPlanService tripPlanService) {
        this.tripPlanService = tripPlanService;
    }

    @PostMapping
    public ResponseEntity<TripPlanDetailResponse> createPlan(
            Authentication auth,
            @Valid @RequestBody TripPlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tripPlanService.createPlan(auth.getName(), request));
    }

    @GetMapping("/my-plans")
    public ResponseEntity<List<TripPlanDetailResponse>> getMyPlans(Authentication auth) {
        return ResponseEntity.ok(tripPlanService.getMyPlans(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TripPlanDetailResponse> getPlan(Authentication auth, @PathVariable Integer id) {
        return ResponseEntity.ok(tripPlanService.getPlanDetail(auth.getName(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TripPlanDetailResponse> updatePlan(
            Authentication auth,
            @PathVariable Integer id,
            @Valid @RequestBody TripPlanRequest request) {
        return ResponseEntity.ok(tripPlanService.updatePlan(auth.getName(), id, request));
    }

    @PostMapping("/{id}/hotel")
    public ResponseEntity<TripPlanDetailResponse> selectHotel(
            Authentication auth,
            @PathVariable Integer id,
            @Valid @RequestBody SelectHotelRequest request) {
        return ResponseEntity.ok(tripPlanService.selectHotel(auth.getName(), id, request));
    }

    @DeleteMapping("/{id}/hotel")
    public ResponseEntity<TripPlanDetailResponse> removeHotel(Authentication auth, @PathVariable Integer id) {
        return ResponseEntity.ok(tripPlanService.removeHotel(auth.getName(), id));
    }

    @PostMapping("/{id}/dining")
    public ResponseEntity<TripPlanDetailResponse> selectDining(
            Authentication auth,
            @PathVariable Integer id,
            @Valid @RequestBody SelectDiningRequest request) {
        return ResponseEntity.ok(tripPlanService.selectDining(auth.getName(), id, request));
    }

    @DeleteMapping("/{id}/dining/{foodId}")
    public ResponseEntity<TripPlanDetailResponse> removeDining(
            Authentication auth,
            @PathVariable Integer id,
            @PathVariable Integer foodId) {
        return ResponseEntity.ok(tripPlanService.removeDining(auth.getName(), id, foodId));
    }

    @PostMapping("/{id}/activities")
    public ResponseEntity<TripPlanDetailResponse> selectActivity(
            Authentication auth,
            @PathVariable Integer id,
            @Valid @RequestBody SelectActivityRequest request) {
        return ResponseEntity.ok(tripPlanService.selectActivity(auth.getName(), id, request));
    }

    @DeleteMapping("/{id}/activities/{activityId}")
    public ResponseEntity<TripPlanDetailResponse> removeActivity(
            Authentication auth,
            @PathVariable Integer id,
            @PathVariable Integer activityId) {
        return ResponseEntity.ok(tripPlanService.removeActivity(auth.getName(), id, activityId));
    }

    @PostMapping("/{id}/transport")
    public ResponseEntity<TripPlanDetailResponse> selectTransport(
            Authentication auth,
            @PathVariable Integer id,
            @Valid @RequestBody SelectTransportRequest request) {
        return ResponseEntity.ok(tripPlanService.selectTransport(auth.getName(), id, request));
    }

    @DeleteMapping("/{id}/transport/{direction}")
    public ResponseEntity<TripPlanDetailResponse> removeTransport(
            Authentication auth,
            @PathVariable Integer id,
            @PathVariable String direction) {
        return ResponseEntity.ok(tripPlanService.removeTransport(auth.getName(), id, direction));
    }

    @GetMapping("/{id}/price-summary")
    public ResponseEntity<PriceSummaryResponse> getPriceSummary(Authentication auth, @PathVariable Integer id) {
        return ResponseEntity.ok(tripPlanService.getPriceSummary(auth.getName(), id));
    }
}
