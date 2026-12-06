package com.trip.tripmanagement.service;

import com.trip.tripmanagement.dto.TripPlanDtos.*;
import com.trip.tripmanagement.entity.*;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class TripPlanService {

    private final TripPlanRepository tripPlanRepository;
    private final TripPlanHotelRepository hotelSelRepo;
    private final TripPlanDiningRepository diningSelRepo;
    private final TripPlanActivityRepository activitySelRepo;
    private final TripPlanTransportRepository transportSelRepo;
    private final DestinationRepository destinationRepository;
    private final TripRepository tripRepository;
    private final HotelRepository hotelRepository;
    private final FoodRepository foodRepository;
    private final ActivityRepository activityRepository;
    private final TransportRepository transportRepository;
    private final AuthService authService;

    public TripPlanService(
            TripPlanRepository tripPlanRepository,
            TripPlanHotelRepository hotelSelRepo,
            TripPlanDiningRepository diningSelRepo,
            TripPlanActivityRepository activitySelRepo,
            TripPlanTransportRepository transportSelRepo,
            DestinationRepository destinationRepository,
            TripRepository tripRepository,
            HotelRepository hotelRepository,
            FoodRepository foodRepository,
            ActivityRepository activityRepository,
            TransportRepository transportRepository,
            AuthService authService) {
        this.tripPlanRepository = tripPlanRepository;
        this.hotelSelRepo = hotelSelRepo;
        this.diningSelRepo = diningSelRepo;
        this.activitySelRepo = activitySelRepo;
        this.transportSelRepo = transportSelRepo;
        this.destinationRepository = destinationRepository;
        this.tripRepository = tripRepository;
        this.hotelRepository = hotelRepository;
        this.foodRepository = foodRepository;
        this.activityRepository = activityRepository;
        this.transportRepository = transportRepository;
        this.authService = authService;
    }

    @Transactional
    public TripPlanDetailResponse createPlan(String userEmail, TripPlanRequest req) {
        User user = authService.getAuthenticatedUser(userEmail);
        validateDates(req);

        TripPlan plan = new TripPlan();
        plan.setUser(user);
        applyRequestFields(plan, req);

        TripPlan saved = tripPlanRepository.save(plan);
        return getPlanDetail(userEmail, saved.getTripPlanId());
    }

    @Transactional
    public TripPlanDetailResponse updatePlan(String userEmail, Integer planId, TripPlanRequest req) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        validateDates(req);
        applyRequestFields(plan, req);

        if (Boolean.TRUE.equals(req.getSkipHotel())) {
            hotelSelRepo.deleteByTripPlanTripPlanId(planId);
        }
        if (Boolean.TRUE.equals(req.getSkipDining())) {
            diningSelRepo.deleteByTripPlanTripPlanId(planId);
        }
        if (Boolean.TRUE.equals(req.getSkipActivities())) {
            activitySelRepo.deleteByTripPlanTripPlanId(planId);
        }
        if (Boolean.TRUE.equals(req.getSkipTransport())) {
            transportSelRepo.deleteByTripPlanTripPlanId(planId);
        }

        tripPlanRepository.save(plan);
        return getPlanDetail(userEmail, planId);
    }

    public List<TripPlanDetailResponse> getMyPlans(String userEmail) {
        User user = authService.getAuthenticatedUser(userEmail);
        return tripPlanRepository.findByUserUserIdOrderByUpdatedAtDesc(user.getUserId())
                .stream()
                .map(this::buildDetail)
                .toList();
    }

    public TripPlanDetailResponse getPlanDetail(String userEmail, Integer planId) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        return buildDetail(plan);
    }

    @Transactional
    public TripPlanDetailResponse selectHotel(String userEmail, Integer planId, SelectHotelRequest req) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        Hotel hotel = hotelRepository.findById(req.getHotelId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Hotel not found"));

        // Single hotel per plan: replace previous hotel selection cleanly
        hotelSelRepo.deleteByTripPlanTripPlanId(planId);
        plan.setSkipHotel(false);
        tripPlanRepository.save(plan);

        int nights = req.getNights() != null && req.getNights() > 0 ? req.getNights() : computeNights(plan);
        int rooms = req.getRooms() != null && req.getRooms() > 0 ? req.getRooms() : 1;
        String roomType = req.getRoomType() != null ? req.getRoomType().toUpperCase() : "STANDARD";

        BigDecimal baseNight = hotel.getCostPerNight() != null ? hotel.getCostPerNight() : BigDecimal.ZERO;
        BigDecimal surcharge = switch (roomType) {
            case "DELUXE" -> BigDecimal.valueOf(2500);
            case "SUITE" -> BigDecimal.valueOf(5000);
            default -> BigDecimal.ZERO;
        };
        BigDecimal unitNight = baseNight.add(surcharge);
        BigDecimal pickupFee = Boolean.TRUE.equals(req.getAirportPickup()) ? BigDecimal.valueOf(1200) : BigDecimal.ZERO;
        BigDecimal total = unitNight.multiply(BigDecimal.valueOf(rooms)).multiply(BigDecimal.valueOf(nights)).add(pickupFee);

        TripPlanHotel sel = new TripPlanHotel();
        sel.setTripPlan(plan);
        sel.setHotel(hotel);
        sel.setRoomType(roomType);
        sel.setRooms(rooms);
        sel.setNights(nights);
        sel.setAirportPickup(Boolean.TRUE.equals(req.getAirportPickup()));
        sel.setPricePerNightSnapshot(unitNight);
        sel.setTotalPriceSnapshot(total);
        hotelSelRepo.save(sel);

        return buildDetail(plan);
    }

    @Transactional
    public TripPlanDetailResponse removeHotel(String userEmail, Integer planId) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        hotelSelRepo.deleteByTripPlanTripPlanId(planId);
        plan.setSkipHotel(true);
        tripPlanRepository.save(plan);
        return buildDetail(plan);
    }

    @Transactional
    public TripPlanDetailResponse selectDining(String userEmail, Integer planId, SelectDiningRequest req) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        Food food = foodRepository.findById(req.getFoodId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Dining option not found"));

        TripPlanDining sel = diningSelRepo.findByTripPlanTripPlanIdAndFoodFoodId(planId, req.getFoodId())
                .orElse(new TripPlanDining());

        plan.setSkipDining(false);
        tripPlanRepository.save(plan);

        String mealPlan = req.getMealPlan() != null ? req.getMealPlan().toUpperCase() : "STANDARD";
        int mealCount = req.getMealCount() != null && req.getMealCount() > 0 ? req.getMealCount() : 1;
        int peopleCount = req.getPeopleCount() != null && req.getPeopleCount() > 0
                ? req.getPeopleCount()
                : (plan.getAdults() + plan.getChildren());

        BigDecimal baseCost = food.getCost() != null ? food.getCost() : BigDecimal.ZERO;
        BigDecimal planSurcharge = switch (mealPlan) {
            case "HALF_BOARD", "HALF-BOARD" -> BigDecimal.valueOf(1200);
            case "FULL_BOARD", "FULL-BOARD" -> BigDecimal.valueOf(2500);
            default -> BigDecimal.ZERO;
        };
        BigDecimal unitPrice = baseCost.add(planSurcharge);
        BigDecimal total = unitPrice.multiply(BigDecimal.valueOf(mealCount)).multiply(BigDecimal.valueOf(peopleCount));

        sel.setTripPlan(plan);
        sel.setFood(food);
        sel.setMealPlan(mealPlan);
        sel.setMealCount(mealCount);
        sel.setPeopleCount(peopleCount);
        sel.setDietaryPreference(req.getDietaryPreference());
        sel.setUnitPriceSnapshot(unitPrice);
        sel.setTotalPriceSnapshot(total);
        diningSelRepo.save(sel);

        return buildDetail(plan);
    }

    @Transactional
    public TripPlanDetailResponse removeDining(String userEmail, Integer planId, Integer foodId) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        diningSelRepo.findByTripPlanTripPlanIdAndFoodFoodId(planId, foodId)
                .ifPresent(diningSelRepo::delete);
        return buildDetail(plan);
    }

    @Transactional
    public TripPlanDetailResponse selectActivity(String userEmail, Integer planId, SelectActivityRequest req) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        Activity activity = activityRepository.findById(req.getActivityId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Activity not found"));

        TripPlanActivity sel = activitySelRepo.findByTripPlanTripPlanIdAndActivityActivityId(planId, req.getActivityId())
                .orElse(new TripPlanActivity());

        plan.setSkipActivities(false);
        tripPlanRepository.save(plan);

        int participants = req.getParticipants() != null && req.getParticipants() > 0
                ? req.getParticipants()
                : (plan.getAdults() + plan.getChildren());

        BigDecimal unitPrice = activity.getCosts() != null ? activity.getCosts() : BigDecimal.ZERO;
        BigDecimal total = unitPrice.multiply(BigDecimal.valueOf(participants));

        sel.setTripPlan(plan);
        sel.setActivity(activity);
        sel.setActivityDate(req.getActivityDate() != null ? req.getActivityDate() : plan.getStartDate());
        sel.setTimeSlot(req.getTimeSlot() != null ? req.getTimeSlot().toUpperCase() : "MORNING");
        sel.setParticipants(participants);
        sel.setUnitPriceSnapshot(unitPrice);
        sel.setTotalPriceSnapshot(total);
        activitySelRepo.save(sel);

        return buildDetail(plan);
    }

    @Transactional
    public TripPlanDetailResponse removeActivity(String userEmail, Integer planId, Integer activityId) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        activitySelRepo.findByTripPlanTripPlanIdAndActivityActivityId(planId, activityId)
                .ifPresent(activitySelRepo::delete);
        return buildDetail(plan);
    }

    @Transactional
    public TripPlanDetailResponse selectTransport(String userEmail, Integer planId, SelectTransportRequest req) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        Transport transport = transportRepository.findById(req.getTransportId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Transport option not found"));

        String direction = req.getDirection() != null ? req.getDirection().toUpperCase() : "OUTBOUND";
        TripPlanTransport sel = transportSelRepo.findByTripPlanTripPlanIdAndDirection(planId, direction)
                .orElse(new TripPlanTransport());

        plan.setSkipTransport(false);
        tripPlanRepository.save(plan);

        int passengers = req.getPassengers() != null && req.getPassengers() > 0
                ? req.getPassengers()
                : (plan.getAdults() + plan.getChildren());

        BigDecimal unitPrice = transport.getCost() != null ? transport.getCost() : BigDecimal.ZERO;
        BigDecimal luggageFee = Boolean.TRUE.equals(req.getLuggageAddon()) ? BigDecimal.valueOf(500) : BigDecimal.ZERO;
        BigDecimal total = unitPrice.multiply(BigDecimal.valueOf(passengers)).add(luggageFee);

        sel.setTripPlan(plan);
        sel.setTransport(transport);
        sel.setDirection(direction);
        sel.setPassengers(passengers);
        sel.setPickupLocation(req.getPickupLocation());
        sel.setLuggageAddon(Boolean.TRUE.equals(req.getLuggageAddon()));
        sel.setUnitPriceSnapshot(unitPrice);
        sel.setTotalPriceSnapshot(total);
        transportSelRepo.save(sel);

        return buildDetail(plan);
    }

    @Transactional
    public TripPlanDetailResponse removeTransport(String userEmail, Integer planId, String direction) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        transportSelRepo.findByTripPlanTripPlanIdAndDirection(planId, direction.toUpperCase())
                .ifPresent(transportSelRepo::delete);
        return buildDetail(plan);
    }

    public PriceSummaryResponse getPriceSummary(String userEmail, Integer planId) {
        TripPlan plan = getOwnedPlan(userEmail, planId);
        return calculatePriceSummary(plan);
    }

    public TripPlan getOwnedPlan(String userEmail, Integer planId) {
        User user = authService.getAuthenticatedUser(userEmail);
        TripPlan plan = tripPlanRepository.findById(planId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Trip plan not found"));

        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole());
        if (!isAdmin && !plan.getUser().getUserId().equals(user.getUserId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have permission to access this trip plan.");
        }
        return plan;
    }

    public PriceSummaryResponse calculatePriceSummary(TripPlan plan) {
        int adults = plan.getAdults() != null ? plan.getAdults() : 1;
        int children = plan.getChildren() != null ? plan.getChildren() : 0;
        BigDecimal perPersonBase = plan.getBasePackagePrice() != null ? plan.getBasePackagePrice() : BigDecimal.ZERO;
        BigDecimal effectiveTravelers = BigDecimal.valueOf(adults).add(BigDecimal.valueOf(children).multiply(BigDecimal.valueOf(0.5)));
        BigDecimal baseAmount = perPersonBase.multiply(effectiveTravelers).setScale(2, RoundingMode.HALF_UP);

        BigDecimal accommodationAmount = Boolean.TRUE.equals(plan.getSkipHotel()) ? BigDecimal.ZERO :
                hotelSelRepo.findByTripPlanTripPlanId(plan.getTripPlanId()).stream()
                        .map(h -> h.getTotalPriceSnapshot() != null ? h.getTotalPriceSnapshot() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal diningAmount = Boolean.TRUE.equals(plan.getSkipDining()) ? BigDecimal.ZERO :
                diningSelRepo.findByTripPlanTripPlanId(plan.getTripPlanId()).stream()
                        .map(d -> d.getTotalPriceSnapshot() != null ? d.getTotalPriceSnapshot() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal activityAmount = Boolean.TRUE.equals(plan.getSkipActivities()) ? BigDecimal.ZERO :
                activitySelRepo.findByTripPlanTripPlanId(plan.getTripPlanId()).stream()
                        .map(a -> a.getTotalPriceSnapshot() != null ? a.getTotalPriceSnapshot() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal transportAmount = Boolean.TRUE.equals(plan.getSkipTransport()) ? BigDecimal.ZERO :
                transportSelRepo.findByTripPlanTripPlanId(plan.getTripPlanId()).stream()
                        .map(t -> t.getTotalPriceSnapshot() != null ? t.getTotalPriceSnapshot() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal subtotal = baseAmount
                .add(accommodationAmount)
                .add(diningAmount)
                .add(activityAmount)
                .add(transportAmount)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal taxAmount = subtotal.multiply(BigDecimal.valueOf(0.05)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal discountAmount = BigDecimal.ZERO;
        BigDecimal grandTotal = subtotal.add(taxAmount).subtract(discountAmount).setScale(2, RoundingMode.HALF_UP);

        return new PriceSummaryResponse(
                baseAmount, accommodationAmount, diningAmount, activityAmount, transportAmount,
                subtotal, taxAmount, discountAmount, grandTotal
        );
    }

    private TripPlanDetailResponse buildDetail(TripPlan plan) {
        return new TripPlanDetailResponse(
                plan,
                hotelSelRepo.findByTripPlanTripPlanId(plan.getTripPlanId()),
                diningSelRepo.findByTripPlanTripPlanId(plan.getTripPlanId()),
                activitySelRepo.findByTripPlanTripPlanId(plan.getTripPlanId()),
                transportSelRepo.findByTripPlanTripPlanId(plan.getTripPlanId()),
                calculatePriceSummary(plan)
        );
    }

    private void applyRequestFields(TripPlan plan, TripPlanRequest req) {
        if (req.getDestinationId() != null) {
            Destination dest = destinationRepository.findById(req.getDestinationId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Destination not found"));
            plan.setDestination(dest);
            if (plan.getBasePackagePrice() == null || plan.getBasePackagePrice().compareTo(BigDecimal.ZERO) == 0) {
                plan.setBasePackagePrice(dest.getStartingPrice() != null ? dest.getStartingPrice() : BigDecimal.ZERO);
            }
        }
        if (req.getBaseTripId() != null) {
            Trip baseTrip = tripRepository.findById(req.getBaseTripId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Trip package not found"));
            plan.setBaseTrip(baseTrip);
            if (baseTrip.getBasePrice() != null) {
                plan.setBasePackagePrice(baseTrip.getBasePrice());
            }
        }
        if (req.getPlanTitle() != null) plan.setPlanTitle(req.getPlanTitle());
        if (req.getTripCategory() != null) plan.setTripCategory(req.getTripCategory());
        if (req.getDepartureCity() != null) plan.setDepartureCity(req.getDepartureCity());
        if (req.getStartDate() != null) plan.setStartDate(req.getStartDate());
        if (req.getEndDate() != null) plan.setEndDate(req.getEndDate());
        if (req.getAdults() != null) plan.setAdults(req.getAdults());
        if (req.getChildren() != null) plan.setChildren(req.getChildren());
        if (req.getInfants() != null) plan.setInfants(req.getInfants());
        if (req.getBudgetRange() != null) plan.setBudgetRange(req.getBudgetRange());
        if (req.getCategoryDetails() != null) plan.setCategoryDetails(req.getCategoryDetails());
        if (req.getSkipHotel() != null) plan.setSkipHotel(req.getSkipHotel());
        if (req.getSkipDining() != null) plan.setSkipDining(req.getSkipDining());
        if (req.getSkipActivities() != null) plan.setSkipActivities(req.getSkipActivities());
        if (req.getSkipTransport() != null) plan.setSkipTransport(req.getSkipTransport());
        if (req.getStatus() != null) plan.setStatus(req.getStatus());
    }

    private void validateDates(TripPlanRequest req) {
        if (req.getStartDate() != null && req.getEndDate() != null && req.getEndDate().isBefore(req.getStartDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Return date cannot be before departure date.");
        }
    }

    private int computeNights(TripPlan plan) {
        if (plan.getStartDate() != null && plan.getEndDate() != null) {
            long days = ChronoUnit.DAYS.between(plan.getStartDate(), plan.getEndDate());
            return (int) Math.max(1, days);
        }
        return 1;
    }
}
