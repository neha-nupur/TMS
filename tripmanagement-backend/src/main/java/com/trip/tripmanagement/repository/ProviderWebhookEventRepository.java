package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.ProviderWebhookEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProviderWebhookEventRepository extends JpaRepository<ProviderWebhookEvent, Integer> {
    Optional<ProviderWebhookEvent> findByEventId(String eventId);
    List<ProviderWebhookEvent> findTop50ByOrderByReceivedAtDesc();
}
