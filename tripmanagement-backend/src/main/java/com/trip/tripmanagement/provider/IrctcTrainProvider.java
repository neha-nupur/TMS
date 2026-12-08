package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.entity.TransportPassenger;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class IrctcTrainProvider implements TrainProvider {

    private final String baseUrl;
    private final String clientId;
    private final String clientSecret;

    public IrctcTrainProvider(
            @Value("${app.provider.train.irctc-base-url:}") String baseUrl,
            @Value("${app.provider.train.irctc-client-id:}") String clientId,
            @Value("${app.provider.train.irctc-client-secret:}") String clientSecret) {
        this.baseUrl = baseUrl == null ? "" : baseUrl.trim();
        this.clientId = clientId == null ? "" : clientId.trim();
        this.clientSecret = clientSecret == null ? "" : clientSecret.trim();
    }

    @Override
    public String getCode() { return "IRCTC_PSP"; }

    @Override
    public String getMode() { return "TRAIN"; }

    @Override
    public String getDisplayName() { return "IRCTC Authorized Rail Partner (PSP/RSP)"; }

    @Override
    public boolean isConfigured() {
        return !baseUrl.isBlank() && !clientId.isBlank() && !clientSecret.isBlank();
    }

    @Override
    public String getEnvironment() {
        return isConfigured() ? "PRODUCTION" : "DISABLED";
    }

    @Override
    public boolean isAuthorizationRequired() { return true; }

    @Override
    public String getOfficialHandoffUrl() { return "https://www.irctc.co.in/nget/train-search"; }

    @Override
    public String getStatusMessage() {
        if (!isConfigured()) {
            return "Live Indian Railways search & ticket booking require an authorized IRCTC PSP/RSP integration, security deposit, and static server IP whitelisting. Voyager never scrapes IRCTC or fabricates PNRs.";
        }
        return "Authorized IRCTC PSP endpoint configured.";
    }

    @Override
    public ProviderStatusInfo getStatusInfo() {
        ProviderStatusInfo info = new ProviderStatusInfo();
        info.setProviderCode(getCode());
        info.setProviderName(getDisplayName());
        info.setMode(getMode());
        info.setConfigured(isConfigured());
        info.setEnvironment(getEnvironment());
        info.setAuthorizationRequired(true);
        info.setSupportsDirectBooking(isConfigured());
        info.setOfficialHandoffUrl(getOfficialHandoffUrl());
        info.setStatusMessage(getStatusMessage());
        info.setSupportedFilters(List.of()); // Only expose filters supported by live provider response
        info.setLastUpdated(LocalDateTime.now().toString());
        return info;
    }

    @Override
    public TrainSearchResponse searchTrains(TrainSearchRequest request) {
        TrainSearchResponse resp = new TrainSearchResponse();
        resp.setProvider(getStatusInfo());
        resp.setResults(List.of());
        return resp;
    }

    @Override
    public ProviderBookingResult bookTrain(TransportBooking booking, List<TransportPassenger> passengers) {
        ProviderBookingResult result = new ProviderBookingResult();
        result.setConfirmed(false);
        result.setStatus("BOOKING_PENDING");
        result.setMessage("Direct railway ticketing is disabled until authorized IRCTC PSP/RSP credentials are configured. Use official IRCTC handoff.");
        return result;
    }

    @Override
    public ProviderBookingResult cancelTrain(TransportBooking booking, String reason) {
        ProviderBookingResult result = new ProviderBookingResult();
        result.setConfirmed(false);
        result.setStatus("CANCELLED");
        result.setMessage("Railway cancellation requires active IRCTC PSP session.");
        return result;
    }
}
