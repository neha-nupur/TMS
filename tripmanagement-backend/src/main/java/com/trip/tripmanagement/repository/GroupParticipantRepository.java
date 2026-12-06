package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.GroupParticipant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroupParticipantRepository extends JpaRepository<GroupParticipant, Integer> {
    List<GroupParticipant> findByGroupTripGroupTripId(Integer groupTripId);
}
