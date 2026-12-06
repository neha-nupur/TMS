package com.trip.tripmanagement.seed;

import com.trip.tripmanagement.entity.*;
import com.trip.tripmanagement.repository.*;
import com.trip.tripmanagement.seed.CatalogueDataSeed.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class CatalogueEnrichmentRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CatalogueEnrichmentRunner.class);

    private final DestinationRepository destinationRepository;
    private final HotelRepository hotelRepository;
    private final FoodRepository foodRepository;
    private final ActivityRepository activityRepository;
    private final TransportRepository transportRepository;
    private final TripPlanHotelRepository tripPlanHotelRepository;
    private final TripPlanDiningRepository tripPlanDiningRepository;
    private final TripPlanActivityRepository tripPlanActivityRepository;
    private final TripPlanTransportRepository tripPlanTransportRepository;
    private final ReviewRepository reviewRepository;

    public CatalogueEnrichmentRunner(
            DestinationRepository destinationRepository,
            HotelRepository hotelRepository,
            FoodRepository foodRepository,
            ActivityRepository activityRepository,
            TransportRepository transportRepository,
            TripPlanHotelRepository tripPlanHotelRepository,
            TripPlanDiningRepository tripPlanDiningRepository,
            TripPlanActivityRepository tripPlanActivityRepository,
            TripPlanTransportRepository tripPlanTransportRepository,
            ReviewRepository reviewRepository) {
        this.destinationRepository = destinationRepository;
        this.hotelRepository = hotelRepository;
        this.foodRepository = foodRepository;
        this.activityRepository = activityRepository;
        this.transportRepository = transportRepository;
        this.tripPlanHotelRepository = tripPlanHotelRepository;
        this.tripPlanDiningRepository = tripPlanDiningRepository;
        this.tripPlanActivityRepository = tripPlanActivityRepository;
        this.tripPlanTransportRepository = tripPlanTransportRepository;
        this.reviewRepository = reviewRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        log.info("Starting Voyager safe catalogue deduplication & enrichment...");

        deduplicateHotels();
        deduplicateFood();
        deduplicateActivities();
        deduplicateTransports();

        Map<String, Destination> destMap = new LinkedHashMap<>();
        for (Destination existing : destinationRepository.findAll()) {
            if (existing.getDestinationName() != null) {
                destMap.put(existing.getDestinationName().trim().toLowerCase(), existing);
            }
        }

        // 1. Upsert & enrich all 26 destinations and their catalogue items
        for (DestSeed ds : CatalogueDataSeed.getDestinations()) {
            Destination dest = destMap.getOrDefault(ds.name().toLowerCase(), new Destination());
            dest.setDestinationName(ds.name());
            dest.setState(ds.state());
            dest.setCountry("India");
            dest.setRegion(ds.region());
            dest.setCategory(ds.category());
            dest.setClimate(ds.climate());
            dest.setBestSeason(ds.bestSeason());
            dest.setCrowdLevel(ds.crowdLevel());
            dest.setShortIntro(ds.shortIntro());
            dest.setDescription(ds.description());
            dest.setIdealDuration(ds.idealDuration());
            dest.setAttractions(ds.attractions());
            dest.setCultureTraditions(ds.culture());
            dest.setFamousCuisines(ds.cuisines());
            dest.setLocalTransportInfo(ds.localTransport());
            dest.setNearbyAttractions(ds.nearby());
            dest.setTravelTips(ds.tips());
            dest.setBudgetRange(ds.budgetRange());
            dest.setPopularCategories(ds.popularCategories());
            dest.setStartingPrice(ds.startingPrice());
            dest.setImageUrl(ds.imageUrl());
            dest.setGalleryImages(ds.gallery());
            dest.setLatitude(ds.lat());
            dest.setLongitude(ds.lon());
            dest.setActive(true);

            Destination savedDest = destinationRepository.save(dest);
            destMap.put(savedDest.getDestinationName().trim().toLowerCase(), savedDest);

            seedDestinationItems(savedDest, ds);
        }

        // 2. Link & enrich legacy rows that had destination = null
        linkAndEnrichLegacyRecords(destMap);

        // 3. Add multi-modal illustrative transport options (Rail, Air, Water, Bus)
        seedMultiModalTransports(destMap);

        // 4. Seed clearly-labeled demo reviews if empty
        seedDemoReviews(destMap);

        log.info("Voyager catalogue enrichment complete: destinations={}, hotels={}, food={}, activities={}, transports={}",
                destinationRepository.count(), hotelRepository.count(), foodRepository.count(),
                activityRepository.count(), transportRepository.count());
    }

    private void seedDestinationItems(Destination dest, DestSeed ds) {
        List<Hotel> existingHotels = hotelRepository.findByDestinationDestinationId(dest.getDestinationId());
        Set<String> hotelNames = existingHotels.stream()
                .map(h -> norm(h.getHotelName()))
                .collect(Collectors.toSet());
        // Also check by city for legacy hotels
        hotelRepository.findByCityIgnoreCase(dest.getDestinationName())
                .forEach(h -> hotelNames.add(norm(h.getHotelName())));

        for (HotelSeed hs : ds.hotels()) {
            if (!hotelNames.contains(norm(hs.name()))) {
                Hotel h = new Hotel();
                h.setDestination(dest);
                h.setHotelName(hs.name());
                h.setCity(dest.getDestinationName());
                h.setAddress(hs.locality());
                h.setHotelType(hs.hotelType());
                h.setStarRating(hs.stars());
                h.setCostPerNight(hs.costPerNight());
                h.setTotalDays(1);
                h.setTotalHotelCost(hs.costPerNight());
                h.setAvailableRooms(hs.availableRooms());
                h.setRoomTypes(hs.roomTypes());
                h.setAmenities(hs.amenities());
                h.setDescription(hs.description());
                h.setImageUrl(hs.imageUrl());
                h.setRating(BigDecimal.valueOf(hs.stars() >= 5 ? 4.8 : hs.stars() >= 4 ? 4.5 : 4.2));
                h.setActive(true);
                hotelRepository.save(h);
                hotelNames.add(norm(hs.name()));
            }
        }

        Set<String> foodNames = foodRepository.findByDestinationDestinationId(dest.getDestinationId()).stream()
                .map(f -> norm(f.getRestaurantName()))
                .collect(Collectors.toSet());
        for (FoodSeed fs : ds.foods()) {
            if (!foodNames.contains(norm(fs.restaurantName()))) {
                Food f = new Food();
                f.setDestination(dest);
                f.setCity(dest.getDestinationName());
                f.setRestaurantName(fs.restaurantName());
                f.setFoodType(fs.foodType());
                f.setCuisineType(fs.cuisineType());
                f.setDescription(fs.description());
                f.setVegetarian(fs.veg());
                f.setJainAvailable(fs.jain());
                f.setMealPlan(fs.mealPlan());
                f.setDiningTimes(fs.diningTimes());
                f.setCost(fs.cost());
                f.setImageUrl(fs.imageUrl());
                f.setActive(true);
                foodRepository.save(f);
                foodNames.add(norm(fs.restaurantName()));
            }
        }

        Set<String> actNames = activityRepository.findByDestinationDestinationId(dest.getDestinationId()).stream()
                .map(a -> norm(a.getActivityName()))
                .collect(Collectors.toSet());
        for (ActivitySeed as : ds.activities()) {
            if (!actNames.contains(norm(as.name()))) {
                Activity a = new Activity();
                a.setDestination(dest);
                a.setActivityName(as.name());
                a.setCategory(as.category());
                a.setLocation(as.location());
                a.setDurationHours(as.durationHours());
                a.setCosts(as.cost());
                a.setAgeRestriction(as.ageRestriction());
                a.setSuitableCategories(as.suitableCategories());
                a.setDescription(as.description());
                a.setNotes(as.description());
                a.setIncludedFacilities(as.facilities());
                a.setSafetyInfo(as.safetyInfo());
                a.setMaxParticipants(25);
                a.setImageUrl(as.imageUrl());
                a.setActive(true);
                activityRepository.save(a);
                actNames.add(norm(as.name()));
            }
        }

        Set<String> trKeys = transportRepository.findByDestinationDestinationId(dest.getDestinationId()).stream()
                .map(t -> norm(t.getProviderName()) + "|" + norm(t.getTransportMode()))
                .collect(Collectors.toSet());
        for (TransportSeed ts : ds.transports()) {
            String key = norm(ts.provider()) + "|" + norm(ts.mode());
            if (!trKeys.contains(key)) {
                Transport t = new Transport();
                t.setDestination(dest);
                t.setTransportMode(ts.mode());
                t.setProviderName(ts.provider());
                t.setDepartureCity(ts.departureCity());
                t.setArrivalCity(ts.arrivalCity());
                t.setDurationHours(ts.durationHours());
                t.setSeatsAvailable(ts.seats());
                t.setCost(ts.cost());
                t.setVehicleType(ts.vehicleType());
                t.setDescription(ts.description());
                t.setImageUrl(ts.imageUrl());
                t.setActive(true);
                transportRepository.save(t);
                trKeys.add(key);
            }
        }
    }

    private void seedMultiModalTransports(Map<String, Destination> destMap) {
        List<TransportSeed> extras = List.of(
            new TransportSeed("Rail (Vande Bharat / Chair Car)", "Indian Railways Express (Estimated)", "Delhi", "Jaipur", 5, 60, BigDecimal.valueOf(1150), "AC Chair Car", "Illustrative rail fare estimate for Delhi-Jaipur express route.", CatalogueDataSeed.TRANS_TRAIN_IMG),
            new TransportSeed("Rail (Shatabdi Express)", "Indian Railways Express (Estimated)", "Delhi", "Agra", 2, 60, BigDecimal.valueOf(850), "AC Chair Car", "Illustrative high-speed rail fare estimate for Delhi-Agra.", CatalogueDataSeed.TRANS_TRAIN_IMG),
            new TransportSeed("Rail (Konkan Express)", "Konkan Railway (Estimated)", "Mumbai", "Goa", 9, 60, BigDecimal.valueOf(1250), "3AC / Vistadome", "Illustrative scenic Konkan rail estimate from Mumbai to Madgaon.", CatalogueDataSeed.TRANS_TRAIN_IMG),
            new TransportSeed("Rail (Golden Temple Mail)", "Indian Railways (Estimated)", "Delhi", "Amritsar", 6, 60, BigDecimal.valueOf(1100), "AC Chair Car", "Illustrative rail fare estimate from New Delhi to Amritsar.", CatalogueDataSeed.TRANS_TRAIN_IMG),
            new TransportSeed("Rail (Kalka-Shimla Toy Train)", "Himalayan Heritage Rail (Estimated)", "Kalka", "Shimla", 5, 30, BigDecimal.valueOf(650), "Shivalik Deluxe", "Illustrative UNESCO narrow-gauge mountain rail estimate.", CatalogueDataSeed.TRANS_TRAIN_IMG),
            new TransportSeed("Volvo AC Sleeper Bus", "Himalayan Volvo Coaches (Estimated)", "Delhi", "Manali", 12, 40, BigDecimal.valueOf(1650), "Semi-Sleeper Volvo", "Illustrative overnight highway coach estimate from Delhi to Manali.", CatalogueDataSeed.TRANS_BUS_IMG),
            new TransportSeed("Flight (Economy Estimate)", "Domestic Air Carrier (Estimated)", "Mumbai / Delhi", "Goa", 2, 30, BigDecimal.valueOf(4800), "Narrowbody Jet", "Illustrative one-way economy airfare estimate (subject to live airline fares).", CatalogueDataSeed.TRANS_FLIGHT_IMG),
            new TransportSeed("Flight (Economy Estimate)", "Domestic Air Carrier (Estimated)", "Delhi", "Leh", 2, 25, BigDecimal.valueOf(6500), "High-Altitude Jet", "Illustrative morning flight estimate to Leh (weather dependent).", CatalogueDataSeed.TRANS_FLIGHT_IMG),
            new TransportSeed("Flight (Economy Estimate)", "Domestic Air Carrier (Estimated)", "Chennai / Kolkata", "Andaman", 2, 30, BigDecimal.valueOf(6200), "Narrowbody Jet", "Illustrative flight estimate to Port Blair (Veer Savarkar Airport).", CatalogueDataSeed.TRANS_FLIGHT_IMG),
            new TransportSeed("Ferry / Cruise Transfer", "Andaman Island Ferry (Estimated)", "Port Blair", "Andaman", 2, 100, BigDecimal.valueOf(1450), "High-Speed Catamaran", "Illustrative inter-island catamaran transfer (Port Blair ↔ Havelock).", CatalogueDataSeed.TRANS_FERRY_IMG),
            new TransportSeed("Backwater Ferry", "Kerala Water Transport (Estimated)", "Kochi", "Alleppey", 3, 40, BigDecimal.valueOf(750), "Tourist Motor Boat", "Illustrative scenic backwater transfer boat.", CatalogueDataSeed.TRANS_FERRY_IMG)
        );

        for (TransportSeed ts : extras) {
            Destination d = destMap.get(ts.arrivalCity().toLowerCase());
            if (d == null) continue;
            boolean exists = transportRepository.findByDestinationDestinationId(d.getDestinationId()).stream()
                    .anyMatch(t -> norm(t.getProviderName()).equals(norm(ts.provider())) && norm(t.getTransportMode()).equals(norm(ts.mode())));
            if (!exists) {
                Transport t = new Transport();
                t.setDestination(d);
                t.setTransportMode(ts.mode());
                t.setProviderName(ts.provider());
                t.setDepartureCity(ts.departureCity());
                t.setArrivalCity(ts.arrivalCity());
                t.setDurationHours(ts.durationHours());
                t.setSeatsAvailable(ts.seats());
                t.setCost(ts.cost());
                t.setVehicleType(ts.vehicleType());
                t.setDescription(ts.description());
                t.setImageUrl(ts.imageUrl());
                t.setActive(true);
                transportRepository.save(t);
            }
        }
    }

    private void linkAndEnrichLegacyRecords(Map<String, Destination> destMap) {
        for (Hotel h : hotelRepository.findAll()) {
            boolean dirty = false;
            if (h.getDestination() == null) {
                Destination match = matchDest(destMap, h.getCity(), h.getTrip() != null ? h.getTrip().getDestination() : null);
                if (match != null) { h.setDestination(match); dirty = true; }
            }
            if (h.getImageUrl() == null || h.getImageUrl().isBlank()) {
                h.setImageUrl(CatalogueDataSeed.HOTEL_BOUTIQUE_IMGS[Math.abs(h.getHotelId()) % CatalogueDataSeed.HOTEL_BOUTIQUE_IMGS.length]);
                dirty = true;
            }
            if (h.getDescription() == null || h.getDescription().isBlank()) {
                h.setDescription("Comfortable accommodation in " + (h.getCity() != null ? h.getCity() : "India") + " with essential traveler amenities.");
                dirty = true;
            }
            if (dirty) hotelRepository.save(h);
        }

        for (Food f : foodRepository.findAll()) {
            boolean dirty = false;
            if (f.getDestination() == null) {
                Destination match = matchDest(destMap, f.getCity(), f.getTrip() != null ? f.getTrip().getDestination() : null);
                if (match != null) {
                    f.setDestination(match);
                    if (f.getCity() == null) f.setCity(match.getDestinationName());
                    dirty = true;
                }
            }
            if (f.getImageUrl() == null || f.getImageUrl().isBlank()) {
                f.setImageUrl(CatalogueDataSeed.FOOD_IMGS[Math.abs(f.getFoodId()) % CatalogueDataSeed.FOOD_IMGS.length]);
                dirty = true;
            }
            if (f.getDescription() == null || f.getDescription().isBlank()) {
                f.setDescription("Curated " + (f.getCuisineType() != null ? f.getCuisineType() : "local") + " dining option.");
                dirty = true;
            }
            if (dirty) foodRepository.save(f);
        }

        for (Activity a : activityRepository.findAll()) {
            boolean dirty = false;
            if (a.getDestination() == null) {
                Destination match = matchDest(destMap, a.getLocation(), a.getTrip() != null ? a.getTrip().getDestination() : null);
                if (match != null) { a.setDestination(match); dirty = true; }
            }
            if (a.getImageUrl() == null || a.getImageUrl().isBlank()) {
                a.setImageUrl(CatalogueDataSeed.ACT_CULTURE_IMG[Math.abs(a.getActivityId()) % CatalogueDataSeed.ACT_CULTURE_IMG.length]);
                dirty = true;
            }
            if (a.getDescription() == null || a.getDescription().isBlank()) {
                a.setDescription(a.getNotes() != null ? a.getNotes() : "Guided local experience in " + (a.getLocation() != null ? a.getLocation() : "India") + ".");
                dirty = true;
            }
            if (dirty) activityRepository.save(a);
        }

        for (Transport t : transportRepository.findAll()) {
            boolean dirty = false;
            if (t.getDestination() == null) {
                Destination match = matchDest(destMap, t.getArrivalCity(), t.getTrip() != null ? t.getTrip().getDestination() : null);
                if (match != null) { t.setDestination(match); dirty = true; }
            }
            if (t.getImageUrl() == null || t.getImageUrl().isBlank()) {
                String m = t.getTransportMode() != null ? t.getTransportMode().toLowerCase() : "";
                t.setImageUrl(m.contains("bus") ? CatalogueDataSeed.TRANS_BUS_IMG : m.contains("train") ? CatalogueDataSeed.TRANS_TRAIN_IMG : m.contains("flight") ? CatalogueDataSeed.TRANS_FLIGHT_IMG : CatalogueDataSeed.TRANS_CAR_IMG);
                dirty = true;
            }
            if (t.getDescription() == null || t.getDescription().isBlank()) {
                t.setDescription("Catalogue transport option (" + (t.getTransportMode() != null ? t.getTransportMode() : "Road") + ").");
                dirty = true;
            }
            if (dirty) transportRepository.save(t);
        }
    }

    private Destination matchDest(Map<String, Destination> destMap, String primary, String fallback) {
        for (String candidate : new String[]{primary, fallback}) {
            if (candidate == null || candidate.isBlank()) continue;
            String c = candidate.trim().toLowerCase();
            if (destMap.containsKey(c)) return destMap.get(c);
            for (var e : destMap.entrySet()) {
                if (c.contains(e.getKey()) || e.getKey().contains(c)) return e.getValue();
            }
        }
        return null;
    }

    private void deduplicateHotels() {
        Map<String, List<Hotel>> groups = hotelRepository.findAll().stream()
                .collect(Collectors.groupingBy(h -> norm(h.getHotelName()) + "|" + norm(h.getCity()) + "|" + norm(h.getAddress()) + "|" + normPrice(h.getCostPerNight())));
        List<TripPlanHotel> refs = tripPlanHotelRepository.findAll();
        int removed = 0;
        for (List<Hotel> group : groups.values()) {
            if (group.size() <= 1) continue;
            group.sort(Comparator.comparing(Hotel::getHotelId));
            Hotel canonical = group.get(0);
            for (int i = 1; i < group.size(); i++) {
                Hotel dup = group.get(i);
                for (TripPlanHotel tph : refs) {
                    if (tph.getHotel().getHotelId().equals(dup.getHotelId())) {
                        tph.setHotel(canonical);
                        tripPlanHotelRepository.save(tph);
                    }
                }
                hotelRepository.delete(dup);
                removed++;
            }
        }
        log.info("Safe Hotel deduplication removed {} exact duplicate rows.", removed);
    }

    private void deduplicateFood() {
        Map<String, List<Food>> groups = foodRepository.findAll().stream()
                .collect(Collectors.groupingBy(f -> norm(f.getRestaurantName()) + "|" + norm(f.getFoodType()) + "|" + norm(f.getCuisineType()) + "|" + normPrice(f.getCost())));
        List<TripPlanDining> refs = tripPlanDiningRepository.findAll();
        int removed = 0;
        for (List<Food> group : groups.values()) {
            if (group.size() <= 1) continue;
            group.sort(Comparator.comparing(Food::getFoodId));
            Food canonical = group.get(0);
            for (int i = 1; i < group.size(); i++) {
                Food dup = group.get(i);
                for (TripPlanDining tpd : refs) {
                    if (tpd.getFood().getFoodId().equals(dup.getFoodId())) {
                        tpd.setFood(canonical);
                        tripPlanDiningRepository.save(tpd);
                    }
                }
                foodRepository.delete(dup);
                removed++;
            }
        }
        log.info("Safe Food deduplication removed {} exact duplicate rows.", removed);
    }

    private void deduplicateActivities() {
        Map<String, List<Activity>> groups = activityRepository.findAll().stream()
                .collect(Collectors.groupingBy(a -> norm(a.getActivityName()) + "|" + norm(a.getLocation()) + "|" + normPrice(a.getCosts())));
        List<TripPlanActivity> refs = tripPlanActivityRepository.findAll();
        int removed = 0;
        for (List<Activity> group : groups.values()) {
            if (group.size() <= 1) continue;
            group.sort(Comparator.comparing(Activity::getActivityId));
            Activity canonical = group.get(0);
            for (int i = 1; i < group.size(); i++) {
                Activity dup = group.get(i);
                for (TripPlanActivity tpa : refs) {
                    if (tpa.getActivity().getActivityId().equals(dup.getActivityId())) {
                        tpa.setActivity(canonical);
                        tripPlanActivityRepository.save(tpa);
                    }
                }
                activityRepository.delete(dup);
                removed++;
            }
        }
        log.info("Safe Activity deduplication removed {} exact duplicate rows.", removed);
    }

    private void deduplicateTransports() {
        Map<String, List<Transport>> groups = transportRepository.findAll().stream()
                .collect(Collectors.groupingBy(t -> norm(t.getProviderName()) + "|" + norm(t.getTransportMode()) + "|" + normPrice(t.getCost())));
        List<TripPlanTransport> refs = tripPlanTransportRepository.findAll();
        int removed = 0;
        for (List<Transport> group : groups.values()) {
            if (group.size() <= 1) continue;
            group.sort(Comparator.comparing(Transport::getTransportId));
            Transport canonical = group.get(0);
            for (int i = 1; i < group.size(); i++) {
                Transport dup = group.get(i);
                for (TripPlanTransport tpt : refs) {
                    if (tpt.getTransport().getTransportId().equals(dup.getTransportId())) {
                        tpt.setTransport(canonical);
                        tripPlanTransportRepository.save(tpt);
                    }
                }
                transportRepository.delete(dup);
                removed++;
            }
        }
        log.info("Safe Transport deduplication removed {} exact duplicate rows.", removed);
    }

    private void seedDemoReviews(Map<String, Destination> destMap) {
        if (reviewRepository.count() > 0) return;
        String[][] samples = {
            {"goa", "Rohan Kulkarni (Demo)", "5", "Loved being able to pick our own boutique stay in Candolim and skip the meal package for local beach shacks."},
            {"manali", "Ananya Verma (Demo)", "5", "Our college group used the Trip Builder for Solang paragliding and Tempo Traveller transport — transparent pricing throughout."},
            {"jaipur", "Meera Nair (Demo)", "4", "The heritage walk and Amber Fort morning slot made planning our family trip effortless."}
        };
        for (String[] s : samples) {
            Destination d = destMap.get(s[0]);
            if (d == null) continue;
            Review r = new Review();
            r.setTargetType("DESTINATION");
            r.setTargetId(d.getDestinationId());
            r.setReviewerName(s[1]);
            r.setRating(Integer.parseInt(s[2]));
            r.setComment(s[3]);
            r.setIsDemo(true);
            reviewRepository.save(r);
        }
    }

    private String norm(String s) {
        return s == null ? "" : s.trim().toLowerCase();
    }

    private String normPrice(BigDecimal b) {
        return b == null ? "0.00" : b.stripTrailingZeros().toPlainString();
    }
}
