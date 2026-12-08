package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.UserOtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface UserOtpVerificationRepository extends JpaRepository<UserOtpVerification, Integer> {
    Optional<UserOtpVerification> findTopByUserUserIdAndChannelOrderByCreatedAtDesc(Integer userId, String channel);
    long countByUserUserIdAndCreatedAtAfter(Integer userId, LocalDateTime after);
}
