package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.GroupTrip;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupTripRepository extends JpaRepository<GroupTrip, Integer> {
    List<GroupTrip> findByOrganizerUserIdOrderByCreatedAtDesc(Integer organizerId);
    Optional<GroupTrip> findByInviteCode(String inviteCode);
}
