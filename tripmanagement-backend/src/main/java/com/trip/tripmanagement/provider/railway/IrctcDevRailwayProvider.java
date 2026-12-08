package com.trip.tripmanagement.provider.railway;

import com.fasterxml.jackson.databind.JsonNode;
import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.entity.TransportPassenger;
import com.trip.tripmanagement.provider.TrainProvider;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
@Primary
public class IrctcDevRailwayProvider implements TrainProvider {

    private final RailwayApiClient apiClient;
    private final RailwayResponseMapper mapper;
    private final boolean apiEnabled;
    private final boolean searchEnabled;
    private final boolean availabilityEnabled;
    private final boolean bookingEnabled;
    private final String irctcPspBaseUrl;

    // Short-TTL in-memory cache for station autocomplete, schedules & fares ONLY (never live seat availability!)
    private final Map<String, CachedEntry<List<LocationSuggestion>>> stationCache = new ConcurrentHashMap<>();
    private final Map<String, CachedEntry<List<TrainRouteStop>>> scheduleCache = new ConcurrentHashMap<>();
    private final Map<String, CachedEntry<Map<String, Object>>> fareCache = new ConcurrentHashMap<>();

    public IrctcDevRailwayProvider(
            RailwayApiClient apiClient,
            RailwayResponseMapper mapper,
            @Value("${railway.enabled:false}") boolean apiEnabled,
            @Value("${railway.search-enabled:false}") boolean searchEnabled,
            @Value("${railway.availability-enabled:false}") boolean availabilityEnabled,
            @Value("${railway.booking-enabled:false}") boolean bookingEnabled,
            @Value("${app.provider.train.irctc-base-url:}") String irctcPspBaseUrl) {
        this.apiClient = apiClient;
        this.mapper = mapper;
        this.apiEnabled = apiEnabled;
        this.searchEnabled = searchEnabled;
        this.availabilityEnabled = availabilityEnabled;
        this.bookingEnabled = bookingEnabled;
        this.irctcPspBaseUrl = irctcPspBaseUrl == null ? "" : irctcPspBaseUrl.trim();
    }

    @Override
    public String getCode() { return "IRCTC_DEV"; }

    @Override
    public String getMode() { return "TRAIN"; }

    @Override
    public String getDisplayName() { return "irctc.dev Railway Data API"; }

    @Override
    public boolean isConfigured() {
        return apiEnabled && searchEnabled && apiClient.hasApiKey();
    }

    @Override
    public String getEnvironment() {
        return isConfigured() ? "PRODUCTION_DATA" : "DISABLED";
    }

    @Override
    public boolean isAuthorizationRequired() { return !isConfigured(); }

    @Override
    public String getOfficialHandoffUrl() { return "https://www.irctc.co.in/"; }

    @Override
    public String getStatusMessage() {
        if (!apiClient.hasApiKey() || !apiEnabled || !searchEnabled) {
            return "Live train information is temporarily unavailable. Please try again later.";
        }
        return "Connected to irctc.dev for live railway search, schedules, fares, and availability.";
    }

    @Override
    public ProviderStatusInfo getStatusInfo() {
        ProviderStatusInfo info = new ProviderStatusInfo();
        info.setProviderCode(getCode());
        info.setProviderName(getDisplayName());
        info.setMode(getMode());
        info.setConfigured(isConfigured());
        info.setEnvironment(getEnvironment());
        info.setAuthorizationRequired(!isConfigured());
        info.setSupportsDirectBooking(bookingEnabled && !irctcPspBaseUrl.isBlank());
        info.setOfficialHandoffUrl(getOfficialHandoffUrl());
        info.setStatusMessage(getStatusMessage());
        info.setErrorType(isConfigured() ? "OK" : "NOT_CONFIGURED");
        info.setSupportedFilters(isConfigured()
                ? List.of("AC_NON_AC", "CLASS", "QUOTA", "DURATION", "AVAILABLE")
                : List.of());
        info.setLastUpdated(LocalDateTime.now().toString());
        return info;
    }

    public List<LocationSuggestion> searchStations(String query) {
        if (!isConfigured() || query == null || query.isBlank()) {
            return List.of();
        }
        String key = query.trim().toLowerCase(Locale.ROOT);
        CachedEntry<List<LocationSuggestion>> cached = stationCache.get(key);
        if (cached != null && !cached.isExpired()) {
            return cached.value;
        }
        try {
            String enc = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
            JsonNode root = apiClient.get("/api/v1/trains/stations?q=" + enc);
            List<LocationSuggestion> mapped = mapper.mapStations(root);
            stationCache.put(key, new CachedEntry<>(mapped, LocalDateTime.now().plusHours(6)));
            return mapped;
        } catch (RailwayApiException ex) {
            return List.of();
        }
    }

    @Override
    public TrainSearchResponse searchTrains(TrainSearchRequest request) {
        TrainSearchResponse resp = new TrainSearchResponse();
        ProviderStatusInfo status = getStatusInfo();
        resp.setProvider(status);
        if (!isConfigured()) {
            resp.setResults(List.of());
            return resp;
        }
        try {
            String from = URLEncoder.encode(request.getFromStation().trim().toUpperCase(), StandardCharsets.UTF_8);
            String to = URLEncoder.encode(request.getToStation().trim().toUpperCase(), StandardCharsets.UTF_8);
            String date = request.getJourneyDate().toString();
            JsonNode root = apiClient.get("/api/v1/trains/search?from=" + from + "&to=" + to + "&date=" + date);
            String quota = request.getQuota() == null ? "GN" : request.getQuota();
            List<TrainResult> trains = mapper.mapTrains(root, date, quota);
            // Enrich classes & fares from /fare?class=all for up to 3 trains if /search omitted classes
            int enriched = 0;
            for (TrainResult tr : trains) {
                if ((tr.getClasses() == null || tr.getClasses().isEmpty()) && enriched < 3) {
                    enriched++;
                    try {
                        Map<String, Object> fareData = getFare(tr.getTrainNumber(), from, to, "all", quota);
                        Object availCls = fareData.get("availableClasses");
                        if (availCls instanceof List<?> list && !list.isEmpty()) {
                            @SuppressWarnings("unchecked")
                            List<TrainClassAvailability> mappedCls = (List<TrainClassAvailability>) list;
                            tr.setClasses(mappedCls);
                        }
                    } catch (Exception ignored) {}
                }
            }
            resp.setResults(trains);
            status.setErrorType(trains.isEmpty() ? "NO_RESULTS" : "OK");
            status.setStatusMessage(trains.isEmpty()
                    ? "No trains are available for this route and date."
                    : "Retrieved " + trains.size() + " train(s) from irctc.dev.");
            status.setLastUpdated(LocalDateTime.now().toString());
        } catch (RailwayApiException ex) {
            status.setErrorType(ex.getErrorType());
            status.setStatusMessage(ex.getMessage());
            resp.setResults(List.of());
        }
        return resp;
    }

    public List<TrainRouteStop> getTrainSchedule(String trainNumber) {
        if (!isConfigured()) {
            throw new RailwayApiException("NOT_CONFIGURED", 503, "Railway API key is not configured.");
        }
        String key = trainNumber.trim();
        CachedEntry<List<TrainRouteStop>> cached = scheduleCache.get(key);
        if (cached != null && !cached.isExpired()) {
            return cached.value;
        }
        JsonNode root = apiClient.get("/api/v1/trains/" + URLEncoder.encode(key, StandardCharsets.UTF_8));
        List<TrainRouteStop> stops = mapper.mapSchedule(root);
        scheduleCache.put(key, new CachedEntry<>(stops, LocalDateTime.now().plusHours(12)));
        return stops;
    }

    public Map<String, Object> getAvailability(String trainNumber, String from, String to, String date, String travelClass, String quota) {
        if (!apiEnabled || !availabilityEnabled || !apiClient.hasApiKey()) {
            throw new RailwayApiException("NOT_CONFIGURED", 503, "Live availability requires RAILWAY_API_KEY and RAILWAY_AVAILABILITY_ENABLED=true.");
        }
        String path = String.format("/api/v1/trains/%s/availability?from=%s&to=%s&date=%s&class=%s&quota=%s",
                enc(trainNumber), enc(from), enc(to), enc(date), enc(travelClass), enc(quota));
        JsonNode root = apiClient.get(path);
        return mapper.mapAvailability(root, trainNumber, travelClass, quota);
    }

    public Map<String, Object> getFare(String trainNumber, String from, String to, String travelClass, String quota) {
        if (!isConfigured()) {
            throw new RailwayApiException("NOT_CONFIGURED", 503, "Live train information is temporarily unavailable. Please try again later.");
        }
        String q = (quota == null || quota.isBlank()) ? "GN" : quota.trim().toUpperCase();
        String cKey = (trainNumber + "|" + from + "|" + to + "|" + travelClass + "|" + q).toUpperCase();
        CachedEntry<Map<String, Object>> cached = fareCache.get(cKey);
        if (cached != null && !cached.isExpired()) {
            return cached.value;
        }
        // irctc.dev /fare endpoint requires class=all and returns all class fares + breakups
        String path = String.format("/api/v1/trains/%s/fare?from=%s&to=%s&class=all&quota=%s",
                enc(trainNumber), enc(from), enc(to), enc(q));
        JsonNode root = apiClient.get(path);
        Map<String, Object> mapped = mapper.mapFare(root, trainNumber, travelClass, q);
        fareCache.put(cKey, new CachedEntry<>(mapped, LocalDateTime.now().plusHours(6)));
        return mapped;
    }

    public Map<String, Object> getPnrStatus(String pnr) {
        if (!isConfigured()) {
            throw new RailwayApiException("NOT_CONFIGURED", 503, "Live train information is temporarily unavailable. Please try again later.");
        }
        String clean = pnr == null ? "" : pnr.trim();
        if (!clean.matches("\\d{10}")) {
            throw new RailwayApiException("BAD_REQUEST", 400, "PNR must be a 10-digit number.");
        }
        JsonNode root = apiClient.get("/api/v1/pnr/" + clean);
        return Map.of(
                "pnr", clean,
                "retrievedAt", LocalDateTime.now().toString(),
                "data", root.path("data").isMissingNode() ? root : root.path("data")
        );
    }

    public Map<String, Object> getLiveStatus(String trainNumber, String date) {
        if (!isConfigured()) {
            throw new RailwayApiException("NOT_CONFIGURED", 503, "Railway API key is not configured.");
        }
        String path = "/api/v1/live/" + enc(trainNumber) + (date != null && !date.isBlank() ? "?date=" + enc(date) : "");
        JsonNode root = apiClient.get(path);
        return Map.of(
                "trainNumber", trainNumber,
                "retrievedAt", LocalDateTime.now().toString(),
                "data", root.path("data").isMissingNode() ? root : root.path("data")
        );
    }

    @Override
    public ProviderBookingResult bookTrain(TransportBooking booking, List<TransportPassenger> passengers) {
        ProviderBookingResult result = new ProviderBookingResult();
        result.setConfirmed(false);
        result.setStatus("BOOKING_PENDING");
        result.setMessage("RAILWAY_BOOKING_ENABLED is false. Direct railway ticketing requires official IRCTC PSP authorization. Use https://www.irctc.co.in/.");
        return result;
    }

    @Override
    public ProviderBookingResult cancelTrain(TransportBooking booking, String reason) {
        ProviderBookingResult result = new ProviderBookingResult();
        result.setConfirmed(false);
        result.setStatus("CANCELLED");
        result.setMessage("Railway cancellation requires active IRCTC PSP authorization.");
        return result;
    }

    private static String enc(String val) {
        return URLEncoder.encode(val == null ? "" : val.trim(), StandardCharsets.UTF_8);
    }

    private record CachedEntry<T>(T value, LocalDateTime expiresAt) {
        boolean isExpired() { return LocalDateTime.now().isAfter(expiresAt); }
    }
}
