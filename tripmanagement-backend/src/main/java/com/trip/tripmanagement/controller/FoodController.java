package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.Food;
import com.trip.tripmanagement.service.FoodService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/food")
public class FoodController {

    private final FoodService foodService;
    private final com.trip.tripmanagement.repository.FoodRepository foodRepository;
    private final com.trip.tripmanagement.repository.DestinationRepository destinationRepository;

    public FoodController(FoodService foodService,
                          com.trip.tripmanagement.repository.FoodRepository foodRepository,
                          com.trip.tripmanagement.repository.DestinationRepository destinationRepository) {
        this.foodService = foodService;
        this.foodRepository = foodRepository;
        this.destinationRepository = destinationRepository;
    }

    @GetMapping("/destination/{destinationId}")
    public List<Food> getByDestination(@PathVariable Integer destinationId) {
        List<Food> byDest = foodRepository.findByDestinationDestinationId(destinationId);
        if (!byDest.isEmpty()) return byDest;
        return destinationRepository.findById(destinationId)
                .map(d -> {
                    String name = d.getDestinationName();
                    List<Food> byCity = foodRepository.findByCityIgnoreCase(name);
                    if (!byCity.isEmpty()) return byCity;
                    List<Food> byTrip = foodService.getAll().stream()
                            .filter(f -> f.getTrip() != null && f.getTrip().getDestination() != null
                                    && f.getTrip().getDestination().equalsIgnoreCase(name))
                            .toList();
                    return !byTrip.isEmpty() ? byTrip : foodService.getAll();
                })
                .orElse(List.of());
    }

    // CREATE
    @PostMapping
    public Food create(@RequestBody Food food) {
        return foodService.create(food);
    }

    // GET ALL
    @GetMapping
    public List<Food> getAll() {
        return foodService.getAll();
    }

    // GET BY ID
    @GetMapping("/{id}")
    public Food getById(@PathVariable Integer id) {
        return foodService.getById(id);
    }

    // UPDATE
    @PutMapping("/{id}")
    public Food update(@PathVariable Integer id, @RequestBody Food updatedFood) {
        return foodService.update(id, updatedFood);
    }

    // PATCH
    @PatchMapping("/{id}")
    public Food patch(@PathVariable Integer id, @RequestBody Food updatedFood) {
        return foodService.patch(id, updatedFood);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public String delete(@PathVariable Integer id) {
        foodService.delete(id);
        return "Food deleted successfully";
    }
}