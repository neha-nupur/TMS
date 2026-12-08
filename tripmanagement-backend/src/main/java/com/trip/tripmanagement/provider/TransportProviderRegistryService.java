package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.entity.IntegrationErrorLog;
import com.trip.tripmanagement.entity.TransportProviderConfig;
import com.trip.tripmanagement.provider.TransportProviderDtos.ProviderStatusInfo;
import com.trip.tripmanagement.repository.IntegrationErrorLogRepository;
import com.trip.tripmanagement.repository.TransportProviderConfigRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TransportProviderRegistryService {

    private final List<TransportProvider> providers;
    private final TransportProviderConfigRepository providerConfigRepo;
    private final IntegrationErrorLogRepository errorLogRepo;

    public TransportProviderRegistryService(
            List<TransportProvider> providers,
            TransportProviderConfigRepository providerConfigRepo,
            IntegrationErrorLogRepository errorLogRepo) {
        this.providers = providers;
        this.providerConfigRepo = providerConfigRepo;
        this.errorLogRepo = errorLogRepo;
    }

    @PostConstruct
    public void syncProviderStatuses() {
        for (TransportProvider p : providers) {
            TransportProviderConfig cfg = providerConfigRepo.findByCode(p.getCode())
                    .orElseGet(TransportProviderConfig::new);
            cfg.setCode(p.getCode());
            cfg.setMode(p.getMode());
            cfg.setDisplayName(p.getDisplayName());
            cfg.setEnvironment(p.getEnvironment());
            cfg.setEnabled(p.isConfigured());
            cfg.setAuthorizationRequired(p.isAuthorizationRequired());
            cfg.setStatus(p.isConfigured() ? "CONNECTED" : (p.isAuthorizationRequired() ? "AUTHORIZATION_REQUIRED" : "AWAITING_CREDENTIALS"));
            cfg.setLastHealthCheck(LocalDateTime.now());
            cfg.setNotes(p.getStatusMessage());
            providerConfigRepo.save(cfg);
        }
    }

    public List<ProviderStatusInfo> getAllStatuses() {
        return providers.stream().map(TransportProvider::getStatusInfo).toList();
    }

    public void logError(String providerCode, String operation, String errorCode, String message) {
        IntegrationErrorLog log = new IntegrationErrorLog();
        log.setProviderCode(providerCode);
        log.setOperation(operation);
        log.setErrorCode(errorCode);
        log.setMessage(message);
        errorLogRepo.save(log);
    }
}
