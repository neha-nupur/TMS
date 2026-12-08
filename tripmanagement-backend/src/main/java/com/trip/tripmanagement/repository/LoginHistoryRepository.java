package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.LoginHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoginHistoryRepository extends JpaRepository<LoginHistory, Integer> {
    List<LoginHistory> findTop20ByUserUserIdOrderByCreatedAtDesc(Integer userId);
}
