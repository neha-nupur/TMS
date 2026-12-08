package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.TransportSearchHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransportSearchHistoryRepository extends JpaRepository<TransportSearchHistory, Integer> {
    List<TransportSearchHistory> findTop15ByUserUserIdOrderBySearchedAtDesc(Integer userId);
    List<TransportSearchHistory> findTop50ByOrderBySearchedAtDesc();
}
