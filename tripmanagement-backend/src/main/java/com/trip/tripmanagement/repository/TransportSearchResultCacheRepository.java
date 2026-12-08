package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TransportSearchResultCache;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TransportSearchResultCacheRepository extends JpaRepository<TransportSearchResultCache, Integer> {
    Optional<TransportSearchResultCache> findByCacheKey(String cacheKey);
}
