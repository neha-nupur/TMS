package com.trip.tripmanagement.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.trip.tripmanagement.entity.*;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.provider.*;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import com.trip.tripmanagement.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class TransportBookingService {

    private final TrainProvider trainProvider;
    private final FlightProvider flightProvider;
    private final BusProvider busProvider;
    private final CabProvider cabProvider;
    private final TransportProviderRegistryService registryService;
    private final RazorpayGatewayService razorpayService;
    private final AuthService authService;
    private final TransportSearchHistoryRepository searchHistoryRepo;
    private final TransportBookingRepository transportBookingRepo;
    private final TransportPassengerRepository passengerRepo;
    private final TrainBookingDetailsRepository trainDetailsRepo;
    private final FlightBookingDetailsRepository flightDetailsRepo;
    private final BusBookingDetailsRepository busDetailsRepo;
    private final CabBookingDetailsRepository cabDetailsRepo;
    private final TransportPaymentRepository transportPaymentRepo;
    private final TransportCancellationRepository cancellationRepo;
    private final TransportRefundRepository refundRepo;
    private final TripPlanRepository tripPlanRepo;
    private final NotificationRepository notificationRepo;
    private final ObjectMapper objectMapper;
    private final boolean requireVerifiedAccount;

    public TransportBookingService(
            TrainProvider trainProvider,
            FlightProvider flightProvider,
            BusProvider busProvider,
            CabProvider cabProvider,
            TransportProviderRegistryService registryService,
            RazorpayGatewayService razorpayService,
            AuthService authService,
            TransportSearchHistoryRepository searchHistoryRepo,
            TransportBookingRepository transportBookingRepo,
            TransportPassengerRepository passengerRepo,
            TrainBookingDetailsRepository trainDetailsRepo,
            FlightBookingDetailsRepository flightDetailsRepo,
            BusBookingDetailsRepository busDetailsRepo,
            CabBookingDetailsRepository cabDetailsRepo,
            TransportPaymentRepository transportPaymentRepo,
            TransportCancellationRepository cancellationRepo,
            TransportRefundRepository refundRepo,
            TripPlanRepository tripPlanRepo,
            NotificationRepository notificationRepo,
            ObjectMapper objectMapper,
            @Value("${app.booking.require-verified:false}") boolean requireVerifiedAccount) {
        this.trainProvider = trainProvider;
        this.flightProvider = flightProvider;
        this.busProvider = busProvider;
        this.cabProvider = cabProvider;
        this.registryService = registryService;
        this.razorpayService = razorpayService;
        this.authService = authService;
        this.searchHistoryRepo = searchHistoryRepo;
        this.transportBookingRepo = transportBookingRepo;
        this.passengerRepo = passengerRepo;
        this.trainDetailsRepo = trainDetailsRepo;
        this.flightDetailsRepo = flightDetailsRepo;
        this.busDetailsRepo = busDetailsRepo;
        this.cabDetailsRepo = cabDetailsRepo;
        this.transportPaymentRepo = transportPaymentRepo;
        this.cancellationRepo = cancellationRepo;
        this.refundRepo = refundRepo;
        this.tripPlanRepo = tripPlanRepo;
        this.notificationRepo = notificationRepo;
        this.objectMapper = objectMapper;
        this.requireVerifiedAccount = requireVerifiedAccount;
    }

    public TrainSearchResponse searchTrains(String userEmail, TrainSearchRequest req) {
        validateRouteAndDate(req.getFromStation(), req.getToStation(), req.getJourneyDate());
        TrainSearchResponse res = trainProvider.searchTrains(req);
        saveSearchHistory(userEmail, "TRAIN", req.getFromStation(), req.getToStation(),
                req.getJourneyDate(), null, req.getPassengers(), req.getTravelClass(), req.getQuota(),
                trainProvider.getCode(), res.getResults().size());
        return res;
    }

    public FlightSearchResponse searchFlights(String userEmail, FlightSearchRequest req) {
        validateRouteAndDate(req.getOrigin(), req.getDestination(), req.getDepartureDate());
        if ("ROUND_TRIP".equalsIgnoreCase(req.getTripType()) && req.getReturnDate() != null
                && req.getReturnDate().isBefore(req.getDepartureDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Return date cannot be before departure date.");
        }
        FlightSearchResponse res = flightProvider.searchFlights(req);
        int totalPax = (req.getAdults() == null ? 1 : req.getAdults())
                + (req.getChildren() == null ? 0 : req.getChildren())
                + (req.getInfants() == null ? 0 : req.getInfants());
        saveSearchHistory(userEmail, "FLIGHT", req.getOrigin(), req.getDestination(),
                req.getDepartureDate(), req.getReturnDate(), totalPax, req.getCabinClass(), null,
                flightProvider.getCode(), res.getResults().size());
        return res;
    }

    public BusSearchResponse searchBuses(String userEmail, BusSearchRequest req) {
        validateRouteAndDate(req.getOriginCity(), req.getDestinationCity(), req.getDepartureDate());
        BusSearchResponse res = busProvider.searchBuses(req);
        saveSearchHistory(userEmail, "BUS", req.getOriginCity(), req.getDestinationCity(),
                req.getDepartureDate(), null, req.getPassengers(), null, null,
                busProvider.getCode(), res.getResults().size());
        return res;
    }

    public CabSearchResponse searchCabs(String userEmail, CabSearchRequest req) {
        if (req.getPickupLocation() == null || req.getPickupLocation().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Pickup location is required.");
        }
        if (req.getPickupDate() == null || req.getPickupDate().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Pickup date must be today or in the future.");
        }
        CabSearchResponse res = cabProvider.searchCabs(req);
        saveSearchHistory(userEmail, "CAB", req.getPickupLocation(),
                req.getDropLocation() == null ? req.getPickupLocation() : req.getDropLocation(),
                req.getPickupDate(), req.getReturnDate(), req.getPassengers(), req.getVehicleCategory(), req.getRideType(),
                cabProvider.getCode(), res.getResults().size());
        return res;
    }

    public List<TransportSearchHistory> getRecentSearches(String userEmail) {
        User user = authService.getAuthenticatedUser(userEmail);
        return searchHistoryRepo.findTop15ByUserUserIdOrderBySearchedAtDesc(user.getUserId());
    }

    @Transactional
    public Map<String, Object> createTransportBooking(String userEmail, Map<String, Object> payload) {
        User user = authService.getAuthenticatedUser(userEmail);
        if (requireVerifiedAccount
                && !Boolean.TRUE.equals(user.getEmailVerified())
                && !Boolean.TRUE.equals(user.getPhoneVerified())) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Please verify your email or mobile number via OTP before booking.");
        }

        // Rate limit: max 10 booking attempts per user per 15 minutes
        long recentBookings = transportBookingRepo.countByUserUserIdAndCreatedAtAfter(
                user.getUserId(), LocalDateTime.now().minusMinutes(15));
        if (recentBookings >= 10) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Booking rate limit reached. Please wait a few minutes.");
        }

        String idempotencyKey = str(payload.get("idempotencyKey"));
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<TransportBooking> existing = transportBookingRepo.findByIdempotencyKey(idempotencyKey);
            if (existing.isPresent()) {
                return buildBookingDetail(existing.get());
            }
        }

        String mode = str(payload.get("mode"));
        if (mode == null || !List.of("TRAIN", "FLIGHT", "BUS", "CAB").contains(mode.toUpperCase())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Valid transport mode (TRAIN, FLIGHT, BUS, CAB) is required.");
        }
        mode = mode.toUpperCase();

        TransportProvider activeProvider = switch (mode) {
            case "TRAIN" -> trainProvider;
            case "FLIGHT" -> flightProvider;
            case "BUS" -> busProvider;
            case "CAB" -> cabProvider;
            default -> throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported mode");
        };

        if (!activeProvider.isConfigured()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    activeProvider.getDisplayName() + " is not configured for live direct booking. "
                            + activeProvider.getStatusMessage());
        }

        String originCode = requireStr(payload.get("originCode"), "Origin is required.");
        String destCode = requireStr(payload.get("destinationCode"), "Destination is required.");
        LocalDate journeyDate = LocalDate.parse(requireStr(payload.get("journeyDate"), "Journey date is required."));
        if (journeyDate.isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Journey date cannot be in the past.");
        }

        BigDecimal baseFare = dec(payload.get("baseFare"));
        BigDecimal taxes = dec(payload.get("taxes"));
        BigDecimal convenienceFee = dec(payload.get("convenienceFee"));
        BigDecimal providerFee = dec(payload.get("providerFee"));
        BigDecimal addonsTotal = dec(payload.get("addonsTotal"));
        BigDecimal totalAmount = baseFare.add(taxes).add(convenienceFee).add(providerFee).add(addonsTotal)
                .setScale(2, RoundingMode.HALF_UP);
        if (totalAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Total payable amount must be greater than zero.");
        }

        TransportBooking tb = new TransportBooking();
        tb.setBookingRef("VGR-TR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        tb.setUser(user);
        tb.setMode(mode);
        tb.setProviderCode(activeProvider.getCode());
        tb.setProviderOfferId(str(payload.get("providerOfferId")));
        tb.setOriginCode(originCode);
        tb.setDestinationCode(destCode);
        tb.setJourneyDate(journeyDate);
        if (payload.get("returnDate") != null && !str(payload.get("returnDate")).isBlank()) {
            tb.setReturnDate(LocalDate.parse(str(payload.get("returnDate"))));
        }
        tb.setStatus("PAYMENT_PENDING");
        tb.setPaymentStatus("PENDING");
        tb.setBaseFare(baseFare);
        tb.setTaxes(taxes);
        tb.setConvenienceFee(convenienceFee);
        tb.setProviderFee(providerFee);
        tb.setAddonsTotal(addonsTotal);
        tb.setTotalAmount(totalAmount);
        tb.setContactName(str(payload.get("contactName")) != null ? str(payload.get("contactName")) : user.getFullName());
        tb.setContactEmail(str(payload.get("contactEmail")) != null ? str(payload.get("contactEmail")) : user.getEmail());
        tb.setContactPhone(str(payload.get("contactPhone")) != null ? str(payload.get("contactPhone")) : user.getPhone());
        tb.setIdempotencyKey(idempotencyKey != null && !idempotencyKey.isBlank() ? idempotencyKey : UUID.randomUUID().toString());
        try {
            tb.setFareSnapshotJson(objectMapper.writeValueAsString(payload));
        } catch (Exception ignored) {}

        if (payload.get("tripPlanId") != null) {
            Integer tpId = Integer.valueOf(payload.get("tripPlanId").toString());
            TripPlan plan = tripPlanRepo.findById(tpId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "TripPlan not found."));
            if (!plan.getUser().getUserId().equals(user.getUserId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Not authorized to link this TripPlan.");
            }
            tb.setTripPlan(plan);
        }

        TransportBooking saved = transportBookingRepo.save(tb);
        savePassengers(saved, payload.get("passengers"));
        saveModeDetails(saved, mode, payload);

        return buildBookingDetail(saved);
    }

    @Transactional
    public Map<String, Object> createPaymentOrder(String userEmail, Integer bookingId, String paymentMethod) {
        TransportBooking tb = getAuthorizedBooking(userEmail, bookingId);
        if ("CONFIRMED".equals(tb.getStatus()) || "CAPTURED".equals(tb.getPaymentStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "This transport booking is already paid.");
        }
        if ("CANCELLED".equals(tb.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot pay for a cancelled booking.");
        }

        Map<String, Object> gw = razorpayService.createGatewayOrder(tb.getTotalAmount(), tb.getBookingRef());
        TransportPayment tp = new TransportPayment();
        tp.setTransportBooking(tb);
        tp.setUser(tb.getUser());
        tp.setOrderId("TP-ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        tp.setGateway(String.valueOf(gw.get("gateway")));
        tp.setGatewayOrderId(String.valueOf(gw.get("gatewayOrderId")));
        tp.setPaymentMethod(paymentMethod == null ? "UPI" : paymentMethod.toUpperCase());
        tp.setStatus("CREATED");
        tp.setAmount(tb.getTotalAmount());
        tp.setCurrency(tb.getCurrency());
        TransportPayment saved = transportPaymentRepo.save(tp);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("paymentId", saved.getId());
        res.put("orderId", saved.getOrderId());
        res.put("gatewayOrderId", saved.getGatewayOrderId());
        res.put("gateway", saved.getGateway());
        res.put("razorpayKeyId", razorpayService.getPublicKeyId());
        res.put("amount", saved.getAmount());
        res.put("currency", saved.getCurrency());
        res.put("testMode", gw.get("testMode"));
        return res;
    }

    @Transactional
    public Map<String, Object> verifyPaymentAndConfirm(String userEmail, Integer bookingId, Map<String, Object> payload) {
        TransportBooking tb = getAuthorizedBooking(userEmail, bookingId);
        String orderId = requireStr(payload.get("orderId"), "orderId is required.");
        TransportPayment tp = transportPaymentRepo.findByOrderId(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Transport payment order not found."));

        if (!tp.getTransportBooking().getId().equals(tb.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Payment order does not belong to this booking.");
        }

        String outcome = str(payload.get("outcome"));
        if (razorpayService.isRazorpayConfigured() && payload.get("razorpaySignature") != null) {
            boolean valid = razorpayService.verifyPaymentSignature(
                    tp.getGatewayOrderId(),
                    str(payload.get("razorpayPaymentId")),
                    str(payload.get("razorpaySignature")));
            if (!valid) {
                tp.setStatus("FAILED");
                tp.setFailureReason("Invalid Razorpay HMAC signature.");
                tp.setVerifiedAt(LocalDateTime.now());
                transportPaymentRepo.save(tp);
                registryService.logError("RAZORPAY", "PAYMENT_VERIFY", "INVALID_SIG", "HMAC verification failed for " + orderId);
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid payment signature.");
            }
            tp.setGatewayPaymentId(str(payload.get("razorpayPaymentId")));
            tp.setGatewaySignature(str(payload.get("razorpaySignature")));
            outcome = "SUCCESS";
        } else if (razorpayService.isRazorpayConfigured()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Razorpay signature is required when live/test Razorpay is active.");
        }

        if ("FAILED".equalsIgnoreCase(outcome) || "CANCELLED".equalsIgnoreCase(outcome) || "TIMEOUT".equalsIgnoreCase(outcome)) {
            tp.setStatus(outcome.toUpperCase());
            tp.setFailureReason(str(payload.get("failureReason")));
            tp.setVerifiedAt(LocalDateTime.now());
            transportPaymentRepo.save(tp);
            tb.setPaymentStatus(outcome.toUpperCase());
            tb.setUpdatedAt(LocalDateTime.now());
            transportBookingRepo.save(tb);
            return buildBookingDetail(tb);
        }

        // Payment captured — now invoke provider booking!
        tp.setStatus("CAPTURED");
        tp.setVerifiedAt(LocalDateTime.now());
        transportPaymentRepo.save(tp);
        tb.setPaymentStatus("CAPTURED");

        List<TransportPassenger> pax = passengerRepo.findByTransportBookingId(tb.getId());
        ProviderBookingResult provRes = switch (tb.getMode()) {
            case "TRAIN" -> trainProvider.bookTrain(tb, pax);
            case "FLIGHT" -> flightProvider.bookFlight(tb, pax);
            case "BUS" -> busProvider.bookBus(tb, pax);
            case "CAB" -> cabProvider.bookCab(tb);
            default -> throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported mode");
        };

        if (provRes.isConfirmed()) {
            tb.setStatus("CONFIRMED");
            tb.setProviderBookingRef(provRes.getProviderBookingRef());
            tb.setPnr(provRes.getPnr());
            notifyUser(tb.getUser(), "BOOKING", "Transport Booking Confirmed",
                    "Booking " + tb.getBookingRef() + " confirmed (PNR/Ref: " + provRes.getPnr() + ").");
        } else {
            // Provider did not confirm after payment — mark BOOKING_PENDING or trigger refund
            tb.setStatus(provRes.getStatus() != null ? provRes.getStatus() : "BOOKING_PENDING");
            registryService.logError(tb.getProviderCode(), "BOOK", "PROVIDER_UNCONFIRMED", provRes.getMessage());
        }
        tb.setUpdatedAt(LocalDateTime.now());
        transportBookingRepo.save(tb);
        return buildBookingDetail(tb);
    }

    @Transactional
    public Map<String, Object> cancelTransportBooking(String userEmail, Integer bookingId, String reason) {
        TransportBooking tb = getAuthorizedBooking(userEmail, bookingId);
        if ("CANCELLED".equals(tb.getStatus()) || "REFUNDED".equals(tb.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Booking is already cancelled.");
        }

        TransportCancellation cancel = new TransportCancellation();
        cancel.setTransportBooking(tb);
        cancel.setReason(reason);
        cancel.setCancellationCharge(BigDecimal.ZERO);
        cancel.setRefundableAmount("CAPTURED".equals(tb.getPaymentStatus()) ? tb.getTotalAmount() : BigDecimal.ZERO);
        cancel.setStatus("CONFIRMED");
        cancellationRepo.save(cancel);

        if ("CAPTURED".equals(tb.getPaymentStatus())) {
            tb.setStatus("REFUND_PENDING");
            TransportRefund refund = new TransportRefund();
            refund.setTransportBooking(tb);
            refund.setAmount(tb.getTotalAmount());
            refund.setStatus("PENDING");
            refund.setReason(reason);
            refundRepo.save(refund);
        } else {
            tb.setStatus("CANCELLED");
        }
        tb.setUpdatedAt(LocalDateTime.now());
        transportBookingRepo.save(tb);
        return buildBookingDetail(tb);
    }

    public List<Map<String, Object>> getMyTransportBookings(String userEmail) {
        User user = authService.getAuthenticatedUser(userEmail);
        return transportBookingRepo.findByUserUserIdOrderByCreatedAtDesc(user.getUserId())
                .stream().map(this::buildBookingDetail).toList();
    }

    public Map<String, Object> getTransportBookingDetail(String userEmail, Integer bookingId) {
        return buildBookingDetail(getAuthorizedBooking(userEmail, bookingId));
    }

    private TransportBooking getAuthorizedBooking(String userEmail, Integer bookingId) {
        User user = authService.getAuthenticatedUser(userEmail);
        TransportBooking tb = transportBookingRepo.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Transport booking not found."));
        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole());
        if (!isAdmin && !tb.getUser().getUserId().equals(user.getUserId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not authorized to access this transport booking.");
        }
        return tb;
    }

    public Map<String, Object> buildBookingDetail(TransportBooking tb) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("booking", tb);
        map.put("passengers", passengerRepo.findByTransportBookingId(tb.getId()));
        map.put("payments", transportPaymentRepo.findByTransportBookingIdOrderByCreatedAtDesc(tb.getId()));
        trainDetailsRepo.findByTransportBookingId(tb.getId()).ifPresent(d -> map.put("trainDetails", d));
        flightDetailsRepo.findByTransportBookingId(tb.getId()).ifPresent(d -> map.put("flightDetails", d));
        busDetailsRepo.findByTransportBookingId(tb.getId()).ifPresent(d -> map.put("busDetails", d));
        cabDetailsRepo.findByTransportBookingId(tb.getId()).ifPresent(d -> map.put("cabDetails", d));
        return map;
    }

    @SuppressWarnings("unchecked")
    private void savePassengers(TransportBooking tb, Object paxObj) {
        if (!(paxObj instanceof List<?> list) || list.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "At least one passenger is required.");
        }
        for (Object item : list) {
            Map<String, Object> m = (Map<String, Object>) item;
            String name = requireStr(m.get("fullName"), "Passenger full name is required.");
            TransportPassenger p = new TransportPassenger();
            p.setTransportBooking(tb);
            p.setFullName(name);
            if (m.get("age") != null) p.setAge(Integer.valueOf(m.get("age").toString()));
            p.setGender(str(m.get("gender")));
            p.setPassengerType(str(m.get("passengerType")) != null ? str(m.get("passengerType")) : "ADULT");
            p.setBerthPreference(str(m.get("berthPreference")));
            p.setSeatNumber(str(m.get("seatNumber")));
            p.setMealPreference(str(m.get("mealPreference")));
            p.setBaggageAddon(str(m.get("baggageAddon")));
            passengerRepo.save(p);
        }
    }

    private void saveModeDetails(TransportBooking tb, String mode, Map<String, Object> payload) {
        switch (mode) {
            case "TRAIN" -> {
                TrainBookingDetails d = new TrainBookingDetails();
                d.setTransportBooking(tb);
                d.setTrainNumber(str(payload.get("trainNumber")) != null ? str(payload.get("trainNumber")) : "N/A");
                d.setTrainName(str(payload.get("trainName")) != null ? str(payload.get("trainName")) : "Train");
                d.setBoardingStationCode(tb.getOriginCode());
                d.setDestinationStationCode(tb.getDestinationCode());
                d.setTravelClass(str(payload.get("travelClass")));
                d.setQuota(str(payload.get("quota")));
                d.setAvailabilityStatus(str(payload.get("availabilityStatus")));
                d.setDepartureTime(str(payload.get("departureTime")));
                d.setArrivalTime(str(payload.get("arrivalTime")));
                d.setDuration(str(payload.get("duration")));
                trainDetailsRepo.save(d);
            }
            case "FLIGHT" -> {
                FlightBookingDetails d = new FlightBookingDetails();
                d.setTransportBooking(tb);
                d.setAirlineName(str(payload.get("airlineName")));
                d.setAirlineCode(str(payload.get("airlineCode")));
                d.setFlightNumber(str(payload.get("flightNumber")));
                d.setCabinClass(str(payload.get("cabinClass")));
                d.setTripType(str(payload.get("tripType")));
                d.setDepartureTime(str(payload.get("departureTime")));
                d.setArrivalTime(str(payload.get("arrivalTime")));
                d.setDuration(str(payload.get("duration")));
                flightDetailsRepo.save(d);
            }
            case "BUS" -> {
                BusBookingDetails d = new BusBookingDetails();
                d.setTransportBooking(tb);
                d.setOperatorName(str(payload.get("operatorName")));
                d.setBusType(str(payload.get("busType")));
                d.setBoardingPoint(str(payload.get("boardingPoint")));
                d.setDroppingPoint(str(payload.get("droppingPoint")));
                d.setSeatNumbers(str(payload.get("seatNumbers")));
                busDetailsRepo.save(d);
            }
            case "CAB" -> {
                CabBookingDetails d = new CabBookingDetails();
                d.setTransportBooking(tb);
                d.setRideType(str(payload.get("rideType")));
                d.setVehicleCategory(str(payload.get("vehicleCategory")));
                d.setPickupAddress(str(payload.get("pickupAddress")));
                d.setDropAddress(str(payload.get("dropAddress")));
                d.setPickupTime(str(payload.get("pickupTime")));
                d.setFareType(str(payload.get("fareType")) != null ? str(payload.get("fareType")) : "ESTIMATED");
                cabDetailsRepo.save(d);
            }
            default -> {}
        }
    }

    private void validateRouteAndDate(String origin, String destination, LocalDate date) {
        if (origin == null || origin.isBlank() || destination == null || destination.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Origin and destination are required.");
        }
        if (origin.trim().equalsIgnoreCase(destination.trim())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Origin and destination cannot be the same.");
        }
        if (date == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Travel date is required.");
        }
        if (date.isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Travel date cannot be in the past.");
        }
    }

    private void saveSearchHistory(String userEmail, String mode, String origin, String dest, LocalDate dep, LocalDate ret,
                                   Integer pax, String cls, String quota, String providerCode, int resultCount) {
        try {
            TransportSearchHistory h = new TransportSearchHistory();
            if (userEmail != null && !userEmail.isBlank()) {
                h.setUser(authService.getAuthenticatedUser(userEmail));
            }
            h.setMode(mode);
            h.setOrigin(origin.trim());
            h.setDestination(dest.trim());
            h.setDepartureDate(dep);
            h.setReturnDate(ret);
            h.setPassengersCount(pax == null ? 1 : pax);
            h.setTravelClass(cls);
            h.setQuota(quota);
            h.setProviderCode(providerCode);
            h.setResultCount(resultCount);
            searchHistoryRepo.save(h);
        } catch (Exception ignored) {}
    }

    private void notifyUser(User user, String type, String title, String message) {
        Notification n = new Notification();
        n.setUser(user);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        notificationRepo.save(n);
    }

    private static String str(Object o) { return o == null ? null : o.toString().trim(); }

    private static String requireStr(Object o, String err) {
        String s = str(o);
        if (s == null || s.isBlank()) throw new ApiException(HttpStatus.BAD_REQUEST, err);
        return s;
    }

    private static BigDecimal dec(Object o) {
        if (o == null || o.toString().isBlank()) return BigDecimal.ZERO;
        return new BigDecimal(o.toString());
    }
}
