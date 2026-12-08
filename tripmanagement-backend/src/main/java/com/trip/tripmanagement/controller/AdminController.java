package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.dto.AuthDtos.UserProfileResponse;
import com.trip.tripmanagement.entity.*;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.*;
import com.trip.tripmanagement.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final DestinationRepository destinationRepository;
    private final HotelRepository hotelRepository;
    private final FoodRepository foodRepository;
    private final ActivityRepository activityRepository;
    private final TransportRepository transportRepository;
    private final AuthService authService;
    private final TransportProviderConfigRepository providerConfigRepo;
    private final TransportBookingRepository transportBookingRepo;
    private final TransportRefundRepository transportRefundRepo;
    private final ProviderWebhookEventRepository webhookEventRepo;
    private final IntegrationErrorLogRepository errorLogRepo;
    private final TransportSearchHistoryRepository searchHistoryRepo;

    public AdminController(
            UserRepository userRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            DestinationRepository destinationRepository,
            HotelRepository hotelRepository,
            FoodRepository foodRepository,
            ActivityRepository activityRepository,
            TransportRepository transportRepository,
            AuthService authService,
            TransportProviderConfigRepository providerConfigRepo,
            TransportBookingRepository transportBookingRepo,
            TransportRefundRepository transportRefundRepo,
            ProviderWebhookEventRepository webhookEventRepo,
            IntegrationErrorLogRepository errorLogRepo,
            TransportSearchHistoryRepository searchHistoryRepo) {
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.destinationRepository = destinationRepository;
        this.hotelRepository = hotelRepository;
        this.foodRepository = foodRepository;
        this.activityRepository = activityRepository;
        this.transportRepository = transportRepository;
        this.authService = authService;
        this.providerConfigRepo = providerConfigRepo;
        this.transportBookingRepo = transportBookingRepo;
        this.transportRefundRepo = transportRefundRepo;
        this.webhookEventRepo = webhookEventRepo;
        this.errorLogRepo = errorLogRepo;
        this.searchHistoryRepo = searchHistoryRepo;
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getAnalytics() {
        List<Booking> allBookings = bookingRepository.findAll();
        BigDecimal totalRevenue = paymentRepository.findAll().stream()
                .filter(p -> "SUCCESS".equalsIgnoreCase(p.getPaymentStatus()))
                .map(p -> p.getAmount() != null ? p.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> categoryDistribution = new LinkedHashMap<>();
        for (Booking b : allBookings) {
            String cat = "Custom";
            if (b.getTripPlan() != null && b.getTripPlan().getTripCategory() != null) {
                cat = b.getTripPlan().getTripCategory();
            } else if (b.getTrip() != null && b.getTrip().getTripType() != null) {
                cat = b.getTrip().getTripType();
            }
            categoryDistribution.merge(cat, 1L, Long::sum);
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalBookings", allBookings.size());
        stats.put("confirmedBookings", bookingRepository.countByBookingStatus("CONFIRMED"));
        stats.put("pendingBookings", bookingRepository.countByBookingStatus("PENDING"));
        stats.put("cancelledBookings", bookingRepository.countByBookingStatus("CANCELLED"));
        stats.put("totalRevenue", totalRevenue);
        stats.put("totalDestinations", destinationRepository.count());
        stats.put("totalHotels", hotelRepository.count());
        stats.put("totalActivities", activityRepository.count());
        stats.put("categoryDistribution", categoryDistribution);
        return ResponseEntity.ok(stats);
    }

    // ---- Users ----
    @GetMapping("/users")
    public ResponseEntity<List<UserProfileResponse>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll().stream().map(authService::toProfile).toList());
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<UserProfileResponse> updateUserRole(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        String role = body.get("role");
        if (role == null || (!role.equalsIgnoreCase("USER") && !role.equalsIgnoreCase("ADMIN"))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Role must be USER or ADMIN");
        }
        user.setRole(role.toUpperCase());
        return ResponseEntity.ok(authService.toProfile(userRepository.save(user)));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<UserProfileResponse> updateUserStatus(@PathVariable Integer id, @RequestBody Map<String, Boolean> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        user.setEnabled(Boolean.TRUE.equals(body.get("enabled")));
        return ResponseEntity.ok(authService.toProfile(userRepository.save(user)));
    }

    // ---- Bookings ----
    @GetMapping("/bookings")
    public ResponseEntity<List<Booking>> getAllBookings() {
        return ResponseEntity.ok(bookingRepository.findAll());
    }

    @PatchMapping("/bookings/{id}/status")
    public ResponseEntity<Booking> updateBookingStatus(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        Booking b = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (body.get("bookingStatus") != null) b.setBookingStatus(body.get("bookingStatus").toUpperCase());
        return ResponseEntity.ok(bookingRepository.save(b));
    }

    // ---- Destinations ----
    @PostMapping("/destinations")
    public ResponseEntity<Destination> createDestination(@RequestBody Destination d) {
        return ResponseEntity.status(HttpStatus.CREATED).body(destinationRepository.save(d));
    }

    @PutMapping("/destinations/{id}")
    public ResponseEntity<Destination> updateDestination(@PathVariable Integer id, @RequestBody Destination d) {
        d.setDestinationId(id);
        return ResponseEntity.ok(destinationRepository.save(d));
    }

    @DeleteMapping("/destinations/{id}")
    public ResponseEntity<Map<String, String>> deleteDestination(@PathVariable Integer id) {
        destinationRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Destination deleted"));
    }

    // ---- Hotels ----
    @PostMapping("/hotels")
    public ResponseEntity<Hotel> createHotel(@RequestBody Hotel h) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hotelRepository.save(h));
    }

    @PutMapping("/hotels/{id}")
    public ResponseEntity<Hotel> updateHotel(@PathVariable Integer id, @RequestBody Hotel h) {
        h.setHotelId(id);
        return ResponseEntity.ok(hotelRepository.save(h));
    }

    @DeleteMapping("/hotels/{id}")
    public ResponseEntity<Map<String, String>> deleteHotel(@PathVariable Integer id) {
        hotelRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Hotel deleted"));
    }

    // ---- Food ----
    @PostMapping("/food")
    public ResponseEntity<Food> createFood(@RequestBody Food f) {
        return ResponseEntity.status(HttpStatus.CREATED).body(foodRepository.save(f));
    }

    @PutMapping("/food/{id}")
    public ResponseEntity<Food> updateFood(@PathVariable Integer id, @RequestBody Food f) {
        f.setFoodId(id);
        return ResponseEntity.ok(foodRepository.save(f));
    }

    @DeleteMapping("/food/{id}")
    public ResponseEntity<Map<String, String>> deleteFood(@PathVariable Integer id) {
        foodRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Food deleted"));
    }

    // ---- Activities ----
    @PostMapping("/activities")
    public ResponseEntity<Activity> createActivity(@RequestBody Activity a) {
        return ResponseEntity.status(HttpStatus.CREATED).body(activityRepository.save(a));
    }

    @PutMapping("/activities/{id}")
    public ResponseEntity<Activity> updateActivity(@PathVariable Integer id, @RequestBody Activity a) {
        a.setActivityId(id);
        return ResponseEntity.ok(activityRepository.save(a));
    }

    @DeleteMapping("/activities/{id}")
    public ResponseEntity<Map<String, String>> deleteActivity(@PathVariable Integer id) {
        activityRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Activity deleted"));
    }

    // ---- Transports ----
    @PostMapping("/transports")
    public ResponseEntity<Transport> createTransport(@RequestBody Transport t) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transportRepository.save(t));
    }

    @PutMapping("/transports/{id}")
    public ResponseEntity<Transport> updateTransport(@PathVariable Integer id, @RequestBody Transport t) {
        t.setTransportId(id);
        return ResponseEntity.ok(transportRepository.save(t));
    }

    @DeleteMapping("/transports/{id}")
    public ResponseEntity<Map<String, String>> deleteTransport(@PathVariable Integer id) {
        transportRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Transport deleted"));
    }

    // ---- Phase 5 Transport Provider & Booking Monitoring ----
    @GetMapping("/transport/overview")
    public ResponseEntity<Map<String, Object>> getTransportOverview() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("providers", providerConfigRepo.findAll());
        out.put("bookings", transportBookingRepo.findAllByOrderByCreatedAtDesc());
        out.put("refunds", transportRefundRepo.findAllByOrderByCreatedAtDesc());
        out.put("webhooks", webhookEventRepo.findTop50ByOrderByReceivedAtDesc());
        out.put("errors", errorLogRepo.findTop50ByOrderByCreatedAtDesc());
        out.put("recentSearches", searchHistoryRepo.findTop50ByOrderBySearchedAtDesc());
        return ResponseEntity.ok(out);
    }
}
