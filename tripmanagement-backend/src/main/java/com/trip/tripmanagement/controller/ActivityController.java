package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.Activity;
import com.trip.tripmanagement.service.ActivityService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final ActivityService activityService;
    private final com.trip.tripmanagement.repository.ActivityRepository activityRepository;
    private final com.trip.tripmanagement.repository.DestinationRepository destinationRepository;

    public ActivityController(ActivityService activityService,
                              com.trip.tripmanagement.repository.ActivityRepository activityRepository,
                              com.trip.tripmanagement.repository.DestinationRepository destinationRepository) {
        this.activityService = activityService;
        this.activityRepository = activityRepository;
        this.destinationRepository = destinationRepository;
    }

    @GetMapping("/destination/{destinationId}")
    public List<Activity> getByDestination(@PathVariable Integer destinationId) {
        List<Activity> byDest = activityRepository.findByDestinationDestinationId(destinationId);
        if (!byDest.isEmpty()) return byDest;
        return destinationRepository.findById(destinationId)
                .map(d -> {
                    String name = d.getDestinationName();
                    List<Activity> byLoc = activityRepository.findByLocationContainingIgnoreCase(name);
                    if (!byLoc.isEmpty()) return byLoc;
                    List<Activity> byTrip = activityService.getAll().stream()
                            .filter(a -> a.getTrip() != null && a.getTrip().getDestination() != null
                                    && a.getTrip().getDestination().equalsIgnoreCase(name))
                            .toList();
                    return !byTrip.isEmpty() ? byTrip : activityService.getAll();
                })
                .orElse(List.of());
    }

    // CREATE
    @PostMapping
    public Activity create(@RequestBody Activity activity) {
        return activityService.create(activity);    }

    // GET ALL
    @GetMapping
    public List<Activity> getAll() {
        return activityService.getAll();    }

    // GET BY ID
    @GetMapping("/{id}")
    public Activity getById(@PathVariable Integer id) {
        return activityService.getById(id);    }

    // PUT (FULL UPDATE)
    @PutMapping("/{id}")
    public Activity update(@PathVariable Integer id, @RequestBody Activity updatedActivity) {
        return activityService.update(id, updatedActivity);
    }

    // PATCH (PARTIAL UPDATE)
    @PatchMapping("/{id}")
    public Activity patch(@PathVariable Integer id, @RequestBody Activity updatedActivity) {
        return activityService.patch(id, updatedActivity);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public String delete(@PathVariable Integer id) {

        activityService.delete(id);
        return "Activity deleted successfully";
    }
}