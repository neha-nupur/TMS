package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.IntegrationErrorLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IntegrationErrorLogRepository extends JpaRepository<IntegrationErrorLog, Integer> {
    List<IntegrationErrorLog> findTop50ByOrderByCreatedAtDesc();
}
