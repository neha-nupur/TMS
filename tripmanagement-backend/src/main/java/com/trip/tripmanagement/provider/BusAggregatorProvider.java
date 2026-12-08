package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.entity.TransportPassenger;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class BusAggregatorProvider implements BusProvider {

    private final String baseUrl;
    private final String apiKey;

    public BusAggregatorProvider(
            @Value("${app.provider.bus.base-url:}") String baseUrl,
            @Value("${app.provider.bus.api-key:}") String apiKey) {
        this.baseUrl = baseUrl == null ? "" : baseUrl.trim();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
    }

    @Override
    public String getCode() { return "BUS_PARTNER"; }

    @Override
    public String getMode() { return "BUS"; }

    @Override
    public String getDisplayName() { return "Authorized Bus GDS (SeatSeller / AbhiBus / Bitla)"; }

    @Override
    public boolean isConfigured() { return !baseUrl.isBlank() && !apiKey.isBlank(); }

    @Override
    public String getEnvironment() { return isConfigured() ? "SANDBOX" : "DISABLED"; }

    @Override
    public boolean isAuthorizationRequired() { return !isConfigured(); }

    @Override
    public String getOfficialHandoffUrl() { return "https://www.redbus.in/"; }

    @Override
    public String getStatusMessage() {
        if (!isConfigured()) {
            return "Live bus seat maps & bookings require partner credentials (BUS_API_BASE_URL and BUS_API_KEY) from redBus SeatSeller, AbhiBus, or Bitla.";
        }
        return "Bus partner API configured.";
    }

    @Override
    public ProviderStatusInfo getStatusInfo() {
        ProviderStatusInfo info = new ProviderStatusInfo();
        info.setProviderCode(getCode());
        info.setProviderName(getDisplayName());
        info.setMode(getMode());
        info.setConfigured(isConfigured());
        info.setEnvironment(getEnvironment());
        info.setAuthorizationRequired(isAuthorizationRequired());
        info.setSupportsDirectBooking(isConfigured());
        info.setOfficialHandoffUrl(getOfficialHandoffUrl());
        info.setStatusMessage(getStatusMessage());
        info.setSupportedFilters(List.of());
        info.setLastUpdated(LocalDateTime.now().toString());
        return info;
    }

    @Override
    public BusSearchResponse searchBuses(BusSearchRequest request) {
        BusSearchResponse resp = new BusSearchResponse();
        resp.setProvider(getStatusInfo());
        resp.setResults(List.of());
        return resp;
    }

    @Override
    public ProviderBookingResult bookBus(TransportBooking booking, List<TransportPassenger> passengers) {
        ProviderBookingResult res = new ProviderBookingResult();
        res.setConfirmed(false);
        res.setStatus("BOOKING_PENDING");
        res.setMessage("Bus booking requires configured partner credentials.");
        return res;
    }

    @Override
    public ProviderBookingResult cancelBus(TransportBooking booking, String reason) {
        ProviderBookingResult res = new ProviderBookingResult();
        res.setConfirmed(false);
        res.setStatus("CANCELLED");
        res.setMessage("Bus partner cancellation not configured.");
        return res;
    }
}
