package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.provider.TransportProviderDtos.ProviderStatusInfo;

public interface TransportProvider {
    String getCode();
    String getMode();
    String getDisplayName();
    boolean isConfigured();
    String getEnvironment();
    boolean isAuthorizationRequired();
    String getOfficialHandoffUrl();
    String getStatusMessage();
    ProviderStatusInfo getStatusInfo();
}
