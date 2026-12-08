package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.TransportSearchHistory;
import com.trip.tripmanagement.provider.*;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import com.trip.tripmanagement.provider.railway.IrctcDevRailwayProvider;
import com.trip.tripmanagement.provider.railway.RailwayApiException;
import com.trip.tripmanagement.service.TransportBookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/transport")
public class TransportSearchController {

    private final LocationDirectoryService locationDirectoryService;
    private final TransportProviderRegistryService registryService;
    private final TransportBookingService bookingService;
    private final FlightProvider flightProvider;
    private final IrctcDevRailwayProvider railwayProvider;

    public TransportSearchController(
            LocationDirectoryService locationDirectoryService,
            TransportProviderRegistryService registryService,
            TransportBookingService bookingService,
            FlightProvider flightProvider,
            IrctcDevRailwayProvider railwayProvider) {
        this.locationDirectoryService = locationDirectoryService;
        this.registryService = registryService;
        this.bookingService = bookingService;
        this.flightProvider = flightProvider;
        this.railwayProvider = railwayProvider;
    }

    @GetMapping("/locations")
    public ResponseEntity<List<LocationSuggestion>> searchLocations(
            @RequestParam(defaultValue = "TRAIN") String mode,
            @RequestParam(defaultValue = "") String q) {
        if ("TRAIN".equalsIgnoreCase(mode) && railwayProvider.isConfigured() && !q.isBlank()) {
            List<LocationSuggestion> live = railwayProvider.searchStations(q);
            if (!live.isEmpty()) return ResponseEntity.ok(live);
        }
        return ResponseEntity.ok(locationDirectoryService.searchLocations(mode, q));
    }

    @GetMapping("/trains/stations")
    public ResponseEntity<List<LocationSuggestion>> trainStations(@RequestParam(defaultValue = "") String query) {
        if (railwayProvider.isConfigured() && !query.isBlank()) {
            List<LocationSuggestion> live = railwayProvider.searchStations(query);
            if (!live.isEmpty()) return ResponseEntity.ok(live);
        }
        return ResponseEntity.ok(locationDirectoryService.searchLocations("TRAIN", query));
    }

    @GetMapping("/trains/{trainNumber}/schedule")
    public ResponseEntity<?> trainSchedule(@PathVariable String trainNumber) {
        try {
            return ResponseEntity.ok(railwayProvider.getTrainSchedule(trainNumber));
        } catch (RailwayApiException ex) {
            return ResponseEntity.status(ex.getHttpStatus())
                    .body(Map.of("errorType", ex.getErrorType(), "message", ex.getMessage()));
        }
    }

    @GetMapping("/trains/{trainNumber}/availability")
    public ResponseEntity<?> trainAvailability(
            @PathVariable String trainNumber,
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam String date,
            @RequestParam(defaultValue = "SL") String travelClass,
            @RequestParam(defaultValue = "GN") String quota) {
        try {
            return ResponseEntity.ok(railwayProvider.getAvailability(trainNumber, from, to, date, travelClass, quota));
        } catch (RailwayApiException ex) {
            return ResponseEntity.status(ex.getHttpStatus())
                    .body(Map.of("errorType", ex.getErrorType(), "message", ex.getMessage()));
        }
    }

    @GetMapping("/trains/{trainNumber}/fare")
    public ResponseEntity<?> trainFare(
            @PathVariable String trainNumber,
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(defaultValue = "all") String travelClass,
            @RequestParam(defaultValue = "GN") String quota) {
        try {
            return ResponseEntity.ok(railwayProvider.getFare(trainNumber, from, to, travelClass, quota));
        } catch (RailwayApiException ex) {
            return ResponseEntity.status(ex.getHttpStatus())
                    .body(Map.of("errorType", ex.getErrorType(), "message", ex.getMessage()));
        }
    }

    @GetMapping("/trains/live-status")
    public ResponseEntity<?> trainLiveStatus(
            @RequestParam String trainNumber,
            @RequestParam(required = false) String date) {
        try {
            return ResponseEntity.ok(railwayProvider.getLiveStatus(trainNumber, date));
        } catch (RailwayApiException ex) {
            return ResponseEntity.status(ex.getHttpStatus())
                    .body(Map.of("errorType", ex.getErrorType(), "message", ex.getMessage()));
        }
    }

    @GetMapping("/trains/pnr/{pnr}")
    public ResponseEntity<?> trainPnrStatus(@PathVariable String pnr) {
        try {
            return ResponseEntity.ok(railwayProvider.getPnrStatus(pnr));
        } catch (RailwayApiException ex) {
            return ResponseEntity.status(ex.getHttpStatus())
                    .body(Map.of("errorType", ex.getErrorType(), "message", ex.getMessage()));
        }
    }

    @GetMapping("/providers/status")
    public ResponseEntity<List<ProviderStatusInfo>> providerStatuses() {
        return ResponseEntity.ok(registryService.getAllStatuses());
    }

    @PostMapping("/trains/search")
    public ResponseEntity<TrainSearchResponse> searchTrains(
            Authentication auth,
            @RequestBody TrainSearchRequest request) {
        return ResponseEntity.ok(bookingService.searchTrains(auth != null ? auth.getName() : null, request));
    }

    @PostMapping("/flights/search")
    public ResponseEntity<FlightSearchResponse> searchFlights(
            Authentication auth,
            @RequestBody FlightSearchRequest request) {
        return ResponseEntity.ok(bookingService.searchFlights(auth != null ? auth.getName() : null, request));
    }

    @GetMapping("/flights/revalidate/{offerId}")
    public ResponseEntity<FlightResult> revalidateFlight(@PathVariable String offerId) {
        FlightResult result = flightProvider.revalidateOffer(offerId);
        if (result == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(result);
    }

    @PostMapping("/buses/search")
    public ResponseEntity<BusSearchResponse> searchBuses(
            Authentication auth,
            @RequestBody BusSearchRequest request) {
        return ResponseEntity.ok(bookingService.searchBuses(auth != null ? auth.getName() : null, request));
    }

    @PostMapping("/cabs/search")
    public ResponseEntity<CabSearchResponse> searchCabs(
            Authentication auth,
            @RequestBody CabSearchRequest request) {
        return ResponseEntity.ok(bookingService.searchCabs(auth != null ? auth.getName() : null, request));
    }

    @GetMapping("/recent-searches")
    public ResponseEntity<List<TransportSearchHistory>> recentSearches(Authentication auth) {
        return ResponseEntity.ok(bookingService.getRecentSearches(auth.getName()));
    }
}
