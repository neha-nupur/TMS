package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TransportProviderConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TransportProviderConfigRepository extends JpaRepository<TransportProviderConfig, Integer> {
    Optional<TransportProviderConfig> findByCode(String code);
    List<TransportProviderConfig> findByMode(String mode);
}
