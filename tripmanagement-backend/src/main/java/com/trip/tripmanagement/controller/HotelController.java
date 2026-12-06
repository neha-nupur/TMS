package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.Hotel;
import com.trip.tripmanagement.service.HotelService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hotels")
public class HotelController {

    private final HotelService hotelService;
    private final com.trip.tripmanagement.repository.HotelRepository hotelRepository;
    private final com.trip.tripmanagement.repository.DestinationRepository destinationRepository;

    public HotelController(HotelService hotelService,
                           com.trip.tripmanagement.repository.HotelRepository hotelRepository,
                           com.trip.tripmanagement.repository.DestinationRepository destinationRepository) {
        this.hotelService = hotelService;
        this.hotelRepository = hotelRepository;
        this.destinationRepository = destinationRepository;
    }

    @GetMapping("/destination/{destinationId}")
    public List<Hotel> getByDestination(@PathVariable Integer destinationId) {
        List<Hotel> byDest = hotelRepository.findByDestinationDestinationId(destinationId);
        if (!byDest.isEmpty()) return byDest;
        return destinationRepository.findById(destinationId)
                .map(d -> {
                    String name = d.getDestinationName();
                    List<Hotel> byCity = hotelRepository.findByCityIgnoreCase(name);
                    if (!byCity.isEmpty()) return byCity;
                    List<Hotel> byTrip = hotelService.getAll().stream()
                            .filter(h -> h.getTrip() != null && h.getTrip().getDestination() != null
                                    && h.getTrip().getDestination().equalsIgnoreCase(name))
                            .toList();
                    return !byTrip.isEmpty() ? byTrip : hotelService.getAll();
                })
                .orElse(List.of());
    }

    // CREATE
    @PostMapping
    public Hotel create(@RequestBody Hotel hotel) {
        return hotelService.create(hotel);
    }

    // GET ALL
    @GetMapping
    public List<Hotel> getAll() {
        return hotelService.getAll();
    }

    // GET BY ID
    @GetMapping("/{id}")
    public Hotel getById(@PathVariable Integer id) {
        return hotelService.getById(id);
    }

    // UPDATE
    @PutMapping("/{id}")
    public Hotel update(@PathVariable Integer id, @RequestBody Hotel updatedHotel) {
        return hotelService.update(id, updatedHotel);
    }

    // PATCH
    @PatchMapping("/{id}")
    public Hotel patch(@PathVariable Integer id, @RequestBody Hotel updatedHotel) {
        return hotelService.patch(id, updatedHotel);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public String delete(@PathVariable Integer id) {
        hotelService.delete(id);
        return "Hotel deleted successfully";
    }
}