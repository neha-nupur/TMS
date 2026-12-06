package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.entity.Transport;
import com.trip.tripmanagement.service.TransportService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transports")
public class TransportController {

    private final TransportService transportService;
    private final com.trip.tripmanagement.repository.TransportRepository transportRepository;
    private final com.trip.tripmanagement.repository.DestinationRepository destinationRepository;

    public TransportController(TransportService transportService,
                               com.trip.tripmanagement.repository.TransportRepository transportRepository,
                               com.trip.tripmanagement.repository.DestinationRepository destinationRepository) {
        this.transportService = transportService;
        this.transportRepository = transportRepository;
        this.destinationRepository = destinationRepository;
    }

    @GetMapping("/search")
    public List<Transport> search(
            @RequestParam(required = false) Integer destinationId,
            @RequestParam(required = false) String mode) {
        List<Transport> results;
        if (destinationId != null) {
            results = transportRepository.findByDestinationDestinationId(destinationId);
            if (results.isEmpty()) {
                results = destinationRepository.findById(destinationId)
                        .map(d -> transportRepository.findByArrivalCityContainingIgnoreCase(d.getDestinationName()))
                        .orElse(List.of());
            }
            if (results.isEmpty()) {
                results = transportService.getAll();
            }
        } else {
            results = transportService.getAll();
        }
        if (mode != null && !mode.isBlank()) {
            String m = mode.trim().toLowerCase();
            results = results.stream()
                    .filter(t -> t.getTransportMode() != null && t.getTransportMode().toLowerCase().contains(m))
                    .toList();
        }
        return results;
    }

    // CREATE
    @PostMapping
    public Transport create(@RequestBody Transport transport) {
        return transportService.create(transport);
    }

    // GET ALL
    @GetMapping
    public List<Transport> getAll() {
        return transportService.getAll();
    }

    // GET BY ID
    @GetMapping("/{id}")
    public Transport getById(@PathVariable Integer id) {
        return transportService.getById(id);
    }

    // UPDATE
    @PutMapping("/{id}")
    public Transport update(@PathVariable Integer id, @RequestBody Transport updatedTransport) {
        return transportService.update(id, updatedTransport);
    }

    // PATCH
    @PatchMapping("/{id}")
    public Transport patch(@PathVariable Integer id, @RequestBody Transport updatedTransport) {
        return transportService.patch(id, updatedTransport);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public String delete(@PathVariable Integer id) {
        transportService.delete(id);
        return "Transport deleted successfully";
    }
}