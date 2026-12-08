package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class CabPartnerProvider implements CabProvider {

    private final String baseUrl;
    private final String apiKey;

    public CabPartnerProvider(
            @Value("${app.provider.cab.base-url:}") String baseUrl,
            @Value("${app.provider.cab.api-key:}") String apiKey) {
        this.baseUrl = baseUrl == null ? "" : baseUrl.trim();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
    }

    @Override
    public String getCode() { return "CAB_PARTNER"; }

    @Override
    public String getMode() { return "CAB"; }

    @Override
    public String getDisplayName() { return "Authorized Cab Fleet Partner (Savaari / Ola)"; }

    @Override
    public boolean isConfigured() { return !baseUrl.isBlank() && !apiKey.isBlank(); }

    @Override
    public String getEnvironment() { return isConfigured() ? "SANDBOX" : "DISABLED"; }

    @Override
    public boolean isAuthorizationRequired() { return !isConfigured(); }

    @Override
    public String getOfficialHandoffUrl() { return "https://www.savaari.com/"; }

    @Override
    public String getStatusMessage() {
        if (!isConfigured()) {
            return "Live cab quotations & driver dispatch require partner credentials (CAB_API_BASE_URL and CAB_API_KEY) from Savaari or Ola.";
        }
        return "Cab partner API configured.";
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
    public CabSearchResponse searchCabs(CabSearchRequest request) {
        CabSearchResponse resp = new CabSearchResponse();
        resp.setProvider(getStatusInfo());
        resp.setResults(List.of());
        return resp;
    }

    @Override
    public ProviderBookingResult bookCab(TransportBooking booking) {
        ProviderBookingResult res = new ProviderBookingResult();
        res.setConfirmed(false);
        res.setStatus("BOOKING_PENDING");
        res.setMessage("Cab dispatch requires configured partner credentials.");
        return res;
    }

    @Override
    public ProviderBookingResult cancelCab(TransportBooking booking, String reason) {
        ProviderBookingResult res = new ProviderBookingResult();
        res.setConfirmed(false);
        res.setStatus("CANCELLED");
        res.setMessage("Cab partner cancellation not configured.");
        return res;
    }
}
