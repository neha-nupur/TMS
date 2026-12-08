package com.trip.tripmanagement.service;

import com.trip.tripmanagement.dto.BookingDtos.*;
import com.trip.tripmanagement.dto.TripPlanDtos.PriceSummaryResponse;
import com.trip.tripmanagement.entity.*;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingWorkflowService {

    private final BookingRepository bookingRepository;
    private final BookingTravelerRepository travelerRepository;
    private final TripPlanRepository tripPlanRepository;
    private final TripPlanHotelRepository hotelSelRepo;
    private final TripPlanDiningRepository diningSelRepo;
    private final TripPlanActivityRepository activitySelRepo;
    private final TripPlanTransportRepository transportSelRepo;
    private final PaymentRepository paymentRepository;
    private final NotificationRepository notificationRepository;
    private final TripPlanService tripPlanService;
    private final AuthService authService;

    public BookingWorkflowService(
            BookingRepository bookingRepository,
            BookingTravelerRepository travelerRepository,
            TripPlanRepository tripPlanRepository,
            TripPlanHotelRepository hotelSelRepo,
            TripPlanDiningRepository diningSelRepo,
            TripPlanActivityRepository activitySelRepo,
            TripPlanTransportRepository transportSelRepo,
            PaymentRepository paymentRepository,
            NotificationRepository notificationRepository,
            TripPlanService tripPlanService,
            AuthService authService) {
        this.bookingRepository = bookingRepository;
        this.travelerRepository = travelerRepository;
        this.tripPlanRepository = tripPlanRepository;
        this.hotelSelRepo = hotelSelRepo;
        this.diningSelRepo = diningSelRepo;
        this.activitySelRepo = activitySelRepo;
        this.transportSelRepo = transportSelRepo;
        this.paymentRepository = paymentRepository;
        this.notificationRepository = notificationRepository;
        this.tripPlanService = tripPlanService;
        this.authService = authService;
    }

    @Transactional
    public BookingDetailResponse createBookingFromPlan(String userEmail, CreateBookingFromPlanRequest req) {
        TripPlan plan = tripPlanService.getOwnedPlan(userEmail, req.getTripPlanId());

        if (plan.getDestination() == null && plan.getBaseTrip() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please select a destination before booking.");
        }

        // Prevent duplicate active booking for the same TripPlan
        var existingOpt = bookingRepository.findByTripPlanTripPlanId(plan.getTripPlanId());
        if (existingOpt.isPresent()) {
            Booking existing = existingOpt.get();
            if (!"CANCELLED".equalsIgnoreCase(existing.getBookingStatus())) {
                return buildDetail(existing);
            }
        }

        PriceSummaryResponse summary = tripPlanService.calculatePriceSummary(plan);

        Booking booking = new Booking();
        booking.setUser(plan.getUser());
        booking.setTrip(plan.getBaseTrip());
        booking.setTripPlan(plan);
        booking.setBookingDate(LocalDate.now());
        booking.setBookingStatus("PENDING");
        booking.setPaymentStatus("PENDING");
        booking.setBookingReference("VGR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setContactName(req.getContactName().trim());
        booking.setContactEmail(req.getContactEmail().trim());
        booking.setContactPhone(req.getContactPhone().trim());
        booking.setEmergencyContact(req.getEmergencyContact());
        booking.setSpecialRequests(req.getSpecialRequests());
        booking.setBaseAmount(summary.getBaseAmount());
        booking.setAccommodationAmount(summary.getAccommodationAmount());
        booking.setDiningAmount(summary.getDiningAmount());
        booking.setActivityAmount(summary.getActivityAmount());
        booking.setTransportAmount(summary.getTransportAmount());
        booking.setTaxAmount(summary.getTaxAmount());
        booking.setDiscountAmount(summary.getDiscountAmount());
        booking.setTotalAmount(summary.getGrandTotal());
        booking.setCreatedAt(LocalDateTime.now());

        Booking saved = bookingRepository.save(booking);

        if (req.getTravelers() != null) {
            for (TravelerInput t : req.getTravelers()) {
                BookingTraveler traveler = new BookingTraveler();
                traveler.setBooking(saved);
                traveler.setFullName(t.getFullName());
                traveler.setAge(t.getAge());
                traveler.setGender(t.getGender());
                traveler.setPhone(t.getPhone());
                traveler.setTravelerType(t.getTravelerType() != null ? t.getTravelerType() : "ADULT");
                travelerRepository.save(traveler);
            }
        }

        plan.setStatus("BOOKED");
        tripPlanRepository.save(plan);

        Notification notif = new Notification();
        notif.setUser(plan.getUser());
        notif.setType("BOOKING");
        notif.setTitle("Booking Created (" + saved.getBookingReference() + ")");
        notif.setMessage("Your booking is PENDING payment verification. Total: ₹" + saved.getTotalAmount());
        notificationRepository.save(notif);

        return buildDetail(saved);
    }

    public List<BookingDetailResponse> getMyBookings(String userEmail) {
        User user = authService.getAuthenticatedUser(userEmail);
        return bookingRepository.findByUserUserIdOrderByBookingIdDesc(user.getUserId())
                .stream()
                .map(this::buildDetail)
                .toList();
    }

    public BookingDetailResponse getBookingDetail(String userEmail, Integer bookingId) {
        Booking booking = getAuthorizedBooking(userEmail, bookingId);
        return buildDetail(booking);
    }

    @Transactional
    public BookingDetailResponse cancelBooking(String userEmail, Integer bookingId, CancelBookingRequest req) {
        Booking booking = getAuthorizedBooking(userEmail, bookingId);
        if ("CANCELLED".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Booking is already cancelled.");
        }
        booking.setBookingStatus("CANCELLED");
        if ("SUCCESS".equalsIgnoreCase(booking.getPaymentStatus())) {
            booking.setPaymentStatus("REFUND_PENDING");
        }
        booking.setCancellationReason(req != null && req.getReason() != null ? req.getReason() : "Cancelled by user");
        booking.setCancelledAt(LocalDateTime.now());
        Booking saved = bookingRepository.save(booking);
        if (saved.getUser() != null) {
            Notification notif = new Notification();
            notif.setUser(saved.getUser());
            notif.setType("BOOKING");
            notif.setTitle("Booking Cancelled (" + saved.getBookingReference() + ")");
            notif.setMessage("REFUND_PENDING".equalsIgnoreCase(saved.getPaymentStatus())
                    ? "Your booking has been cancelled and refund is pending processing."
                    : "Your booking has been cancelled as requested.");
            notificationRepository.save(notif);
        }
        return buildDetail(saved);
    }

    public Booking getAuthorizedBooking(String userEmail, Integer bookingId) {
        User user = authService.getAuthenticatedUser(userEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));

        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole());
        if (!isAdmin && (booking.getUser() == null || !booking.getUser().getUserId().equals(user.getUserId()))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorized to access this booking.");
        }
        return booking;
    }

    public BookingDetailResponse buildDetail(Booking booking) {
        Integer planId = booking.getTripPlan() != null ? booking.getTripPlan().getTripPlanId() : null;
        List<TripPlanHotel> hotels = planId != null ? hotelSelRepo.findByTripPlanTripPlanId(planId) : List.of();
        List<TripPlanDining> dining = planId != null ? diningSelRepo.findByTripPlanTripPlanId(planId) : List.of();
        List<TripPlanActivity> activities = planId != null ? activitySelRepo.findByTripPlanTripPlanId(planId) : List.of();
        List<TripPlanTransport> transports = planId != null ? transportSelRepo.findByTripPlanTripPlanId(planId) : List.of();

        String baseSvcState = "CANCELLED".equalsIgnoreCase(booking.getBookingStatus())
                ? "CANCELLED"
                : ("CONFIRMED".equalsIgnoreCase(booking.getBookingStatus()) ? "CONFIRMED" : "PENDING_PAYMENT");

        java.util.Map<String, String> statuses = new java.util.LinkedHashMap<>();
        statuses.put("hotel", hotels.isEmpty() ? "NOT_SELECTED" : baseSvcState);
        statuses.put("dining", dining.isEmpty() ? "NOT_SELECTED" : baseSvcState);
        statuses.put("activities", activities.isEmpty() ? "NOT_SELECTED" : baseSvcState);
        statuses.put("transport", transports.isEmpty() ? "NOT_SELECTED" : baseSvcState);

        return new BookingDetailResponse(
                booking,
                travelerRepository.findByBookingBookingId(booking.getBookingId()),
                hotels,
                dining,
                activities,
                transports,
                paymentRepository.findByBookingBookingId(booking.getBookingId()),
                statuses
        );
    }
}
