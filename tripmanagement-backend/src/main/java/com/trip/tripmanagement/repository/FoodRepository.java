package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.Food;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FoodRepository extends JpaRepository<Food, Integer> {
    List<Food> findByDestinationDestinationId(Integer destinationId);
    List<Food> findByCityIgnoreCase(String city);
    List<Food> findByTripTripId(Integer tripId);
}
