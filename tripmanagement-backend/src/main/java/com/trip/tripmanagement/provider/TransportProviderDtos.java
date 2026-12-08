package com.trip.tripmanagement.provider;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class TransportProviderDtos {

    public static class LocationSuggestion {
        private String code;
        private String name;
        private String city;
        private String state;
        private String type; // STATION, AIRPORT, CITY, BUS_STAND

        public LocationSuggestion() {}
        public LocationSuggestion(String code, String name, String city, String state, String type) {
            this.code = code;
            this.name = name;
            this.city = city;
            this.state = state;
            this.type = type;
        }

        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
    }

    public static class ProviderStatusInfo {
        private String providerCode;
        private String providerName;
        private String mode;
        private boolean configured;
        private String environment; // DISABLED, SANDBOX, PRODUCTION
        private boolean authorizationRequired;
        private boolean supportsDirectBooking;
        private String officialHandoffUrl;
        private String statusMessage;
        private String errorType; // OK, NOT_CONFIGURED, NO_RESULTS, AUTH_ERROR, RATE_LIMITED, TIMEOUT, UNAVAILABLE, BAD_REQUEST
        private List<String> supportedFilters;
        private String lastUpdated;

        public String getProviderCode() { return providerCode; }
        public void setProviderCode(String providerCode) { this.providerCode = providerCode; }
        public String getProviderName() { return providerName; }
        public void setProviderName(String providerName) { this.providerName = providerName; }
        public String getMode() { return mode; }
        public void setMode(String mode) { this.mode = mode; }
        public boolean isConfigured() { return configured; }
        public void setConfigured(boolean configured) { this.configured = configured; }
        public String getEnvironment() { return environment; }
        public void setEnvironment(String environment) { this.environment = environment; }
        public boolean isAuthorizationRequired() { return authorizationRequired; }
        public void setAuthorizationRequired(boolean authorizationRequired) { this.authorizationRequired = authorizationRequired; }
        public boolean isSupportsDirectBooking() { return supportsDirectBooking; }
        public void setSupportsDirectBooking(boolean supportsDirectBooking) { this.supportsDirectBooking = supportsDirectBooking; }
        public String getOfficialHandoffUrl() { return officialHandoffUrl; }
        public void setOfficialHandoffUrl(String officialHandoffUrl) { this.officialHandoffUrl = officialHandoffUrl; }
        public String getStatusMessage() { return statusMessage; }
        public void setStatusMessage(String statusMessage) { this.statusMessage = statusMessage; }
        public String getErrorType() { return errorType; }
        public void setErrorType(String errorType) { this.errorType = errorType; }
        public List<String> getSupportedFilters() { return supportedFilters; }
        public void setSupportedFilters(List<String> supportedFilters) { this.supportedFilters = supportedFilters; }
        public String getLastUpdated() { return lastUpdated; }
        public void setLastUpdated(String lastUpdated) { this.lastUpdated = lastUpdated; }
    }

    public static class FareBreakdown {
        private BigDecimal baseFare = BigDecimal.ZERO;
        private BigDecimal taxes = BigDecimal.ZERO;
        private BigDecimal convenienceFee = BigDecimal.ZERO;
        private BigDecimal providerFee = BigDecimal.ZERO;
        private BigDecimal addonsTotal = BigDecimal.ZERO;
        private BigDecimal totalAmount = BigDecimal.ZERO;
        private String currency = "INR";
        private String fareType = "CONFIRMED"; // CONFIRMED or ESTIMATED

        public BigDecimal getBaseFare() { return baseFare; }
        public void setBaseFare(BigDecimal baseFare) { this.baseFare = baseFare; }
        public BigDecimal getTaxes() { return taxes; }
        public void setTaxes(BigDecimal taxes) { this.taxes = taxes; }
        public BigDecimal getConvenienceFee() { return convenienceFee; }
        public void setConvenienceFee(BigDecimal convenienceFee) { this.convenienceFee = convenienceFee; }
        public BigDecimal getProviderFee() { return providerFee; }
        public void setProviderFee(BigDecimal providerFee) { this.providerFee = providerFee; }
        public BigDecimal getAddonsTotal() { return addonsTotal; }
        public void setAddonsTotal(BigDecimal addonsTotal) { this.addonsTotal = addonsTotal; }
        public BigDecimal getTotalAmount() { return totalAmount; }
        public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
        public String getCurrency() { return currency; }
        public void setCurrency(String currency) { this.currency = currency; }
        public String getFareType() { return fareType; }
        public void setFareType(String fareType) { this.fareType = fareType; }
    }

    // ---- TRAIN ----
    public static class TrainSearchRequest {
        private String fromStation;
        private String toStation;
        private LocalDate journeyDate;
        private Integer passengers = 1;
        private String travelClass;
        private String quota = "GN";

        public String getFromStation() { return fromStation; }
        public void setFromStation(String fromStation) { this.fromStation = fromStation; }
        public String getToStation() { return toStation; }
        public void setToStation(String toStation) { this.toStation = toStation; }
        public LocalDate getJourneyDate() { return journeyDate; }
        public void setJourneyDate(LocalDate journeyDate) { this.journeyDate = journeyDate; }
        public Integer getPassengers() { return passengers; }
        public void setPassengers(Integer passengers) { this.passengers = passengers; }
        public String getTravelClass() { return travelClass; }
        public void setTravelClass(String travelClass) { this.travelClass = travelClass; }
        public String getQuota() { return quota; }
        public void setQuota(String quota) { this.quota = quota; }
    }

    public static class TrainClassAvailability {
        private String classCode; // 1A, 2A, 3A, 3E, SL, CC, EC, 2S
        private String className;
        private BigDecimal fare;
        private String availabilityStatus; // AVAILABLE, RAC, WAITLIST, REGRET, NOT_AVAILABLE, UNKNOWN
        private Integer availableCount;
        private String statusText;
        private String quota;
        private String lastUpdated;
        private boolean freeCancellation;

        public String getClassCode() { return classCode; }
        public void setClassCode(String classCode) { this.classCode = classCode; }
        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }
        public BigDecimal getFare() { return fare; }
        public void setFare(BigDecimal fare) { this.fare = fare; }
        public String getAvailabilityStatus() { return availabilityStatus; }
        public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }
        public Integer getAvailableCount() { return availableCount; }
        public void setAvailableCount(Integer availableCount) { this.availableCount = availableCount; }
        public String getStatusText() { return statusText; }
        public void setStatusText(String statusText) { this.statusText = statusText; }
        public String getQuota() { return quota; }
        public void setQuota(String quota) { this.quota = quota; }
        public String getLastUpdated() { return lastUpdated; }
        public void setLastUpdated(String lastUpdated) { this.lastUpdated = lastUpdated; }
        public boolean isFreeCancellation() { return freeCancellation; }
        public void setFreeCancellation(boolean freeCancellation) { this.freeCancellation = freeCancellation; }
    }

    public static class TrainRouteStop {
        private String stationCode;
        private String stationName;
        private String arrivalTime;
        private String departureTime;
        private String haltDuration;
        private Integer dayNumber;
        private Integer distanceKm;

        public String getStationCode() { return stationCode; }
        public void setStationCode(String stationCode) { this.stationCode = stationCode; }
        public String getStationName() { return stationName; }
        public void setStationName(String stationName) { this.stationName = stationName; }
        public String getArrivalTime() { return arrivalTime; }
        public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }
        public String getDepartureTime() { return departureTime; }
        public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }
        public String getHaltDuration() { return haltDuration; }
        public void setHaltDuration(String haltDuration) { this.haltDuration = haltDuration; }
        public Integer getDayNumber() { return dayNumber; }
        public void setDayNumber(Integer dayNumber) { this.dayNumber = dayNumber; }
        public Integer getDistanceKm() { return distanceKm; }
        public void setDistanceKm(Integer distanceKm) { this.distanceKm = distanceKm; }
    }

    public static class TrainResult {
        private String offerId;
        private String trainNumber;
        private String trainName;
        private String trainType;
        private String departureStationCode;
        private String departureStationName;
        private String arrivalStationCode;
        private String arrivalStationName;
        private String departureTime;
        private String arrivalTime;
        private String departureDate;
        private String arrivalDate;
        private String duration;
        private Integer durationMinutes;
        private List<String> runningDays;
        private List<TrainClassAvailability> classes;
        private List<TrainRouteStop> routeStops;
        private String cancellationPolicy;

        public String getOfferId() { return offerId; }
        public void setOfferId(String offerId) { this.offerId = offerId; }
        public String getTrainNumber() { return trainNumber; }
        public void setTrainNumber(String trainNumber) { this.trainNumber = trainNumber; }
        public String getTrainName() { return trainName; }
        public void setTrainName(String trainName) { this.trainName = trainName; }
        public String getTrainType() { return trainType; }
        public void setTrainType(String trainType) { this.trainType = trainType; }
        public String getDepartureStationCode() { return departureStationCode; }
        public void setDepartureStationCode(String departureStationCode) { this.departureStationCode = departureStationCode; }
        public String getDepartureStationName() { return departureStationName; }
        public void setDepartureStationName(String departureStationName) { this.departureStationName = departureStationName; }
        public String getArrivalStationCode() { return arrivalStationCode; }
        public void setArrivalStationCode(String arrivalStationCode) { this.arrivalStationCode = arrivalStationCode; }
        public String getArrivalStationName() { return arrivalStationName; }
        public void setArrivalStationName(String arrivalStationName) { this.arrivalStationName = arrivalStationName; }
        public String getDepartureTime() { return departureTime; }
        public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }
        public String getArrivalTime() { return arrivalTime; }
        public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }
        public String getDepartureDate() { return departureDate; }
        public void setDepartureDate(String departureDate) { this.departureDate = departureDate; }
        public String getArrivalDate() { return arrivalDate; }
        public void setArrivalDate(String arrivalDate) { this.arrivalDate = arrivalDate; }
        public String getDuration() { return duration; }
        public void setDuration(String duration) { this.duration = duration; }
        public Integer getDurationMinutes() { return durationMinutes; }
        public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
        public List<String> getRunningDays() { return runningDays; }
        public void setRunningDays(List<String> runningDays) { this.runningDays = runningDays; }
        public List<TrainClassAvailability> getClasses() { return classes; }
        public void setClasses(List<TrainClassAvailability> classes) { this.classes = classes; }
        public List<TrainRouteStop> getRouteStops() { return routeStops; }
        public void setRouteStops(List<TrainRouteStop> routeStops) { this.routeStops = routeStops; }
        public String getCancellationPolicy() { return cancellationPolicy; }
        public void setCancellationPolicy(String cancellationPolicy) { this.cancellationPolicy = cancellationPolicy; }
    }

    public static class TrainSearchResponse {
        private ProviderStatusInfo provider;
        private List<TrainResult> results = List.of();

        public ProviderStatusInfo getProvider() { return provider; }
        public void setProvider(ProviderStatusInfo provider) { this.provider = provider; }
        public List<TrainResult> getResults() { return results; }
        public void setResults(List<TrainResult> results) { this.results = results; }
    }

    // ---- FLIGHT ----
    public static class FlightSearchRequest {
        private String tripType = "ONE_WAY"; // ONE_WAY, ROUND_TRIP
        private String origin;
        private String destination;
        private LocalDate departureDate;
        private LocalDate returnDate;
        private Integer adults = 1;
        private Integer children = 0;
        private Integer infants = 0;
        private String cabinClass = "economy"; // economy, premium_economy, business, first

        public String getTripType() { return tripType; }
        public void setTripType(String tripType) { this.tripType = tripType; }
        public String getOrigin() { return origin; }
        public void setOrigin(String origin) { this.origin = origin; }
        public String getDestination() { return destination; }
        public void setDestination(String destination) { this.destination = destination; }
        public LocalDate getDepartureDate() { return departureDate; }
        public void setDepartureDate(LocalDate departureDate) { this.departureDate = departureDate; }
        public LocalDate getReturnDate() { return returnDate; }
        public void setReturnDate(LocalDate returnDate) { this.returnDate = returnDate; }
        public Integer getAdults() { return adults; }
        public void setAdults(Integer adults) { this.adults = adults; }
        public Integer getChildren() { return children; }
        public void setChildren(Integer children) { this.children = children; }
        public Integer getInfants() { return infants; }
        public void setInfants(Integer infants) { this.infants = infants; }
        public String getCabinClass() { return cabinClass; }
        public void setCabinClass(String cabinClass) { this.cabinClass = cabinClass; }
    }

    public static class FlightResult {
        private String offerId;
        private String airlineName;
        private String airlineCode;
        private String airlineLogoUrl;
        private String flightNumber;
        private String originAirport;
        private String destinationAirport;
        private String departureTime;
        private String arrivalTime;
        private String duration;
        private Integer stops;
        private String layoverDetails;
        private String baggageAllowance;
        private String fareFamily;
        private boolean refundable;
        private String changePolicy;
        private BigDecimal baseFare;
        private BigDecimal taxes;
        private BigDecimal totalFare;
        private String currency;
        private String expiresAt;

        public String getOfferId() { return offerId; }
        public void setOfferId(String offerId) { this.offerId = offerId; }
        public String getAirlineName() { return airlineName; }
        public void setAirlineName(String airlineName) { this.airlineName = airlineName; }
        public String getAirlineCode() { return airlineCode; }
        public void setAirlineCode(String airlineCode) { this.airlineCode = airlineCode; }
        public String getAirlineLogoUrl() { return airlineLogoUrl; }
        public void setAirlineLogoUrl(String airlineLogoUrl) { this.airlineLogoUrl = airlineLogoUrl; }
        public String getFlightNumber() { return flightNumber; }
        public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }
        public String getOriginAirport() { return originAirport; }
        public void setOriginAirport(String originAirport) { this.originAirport = originAirport; }
        public String getDestinationAirport() { return destinationAirport; }
        public void setDestinationAirport(String destinationAirport) { this.destinationAirport = destinationAirport; }
        public String getDepartureTime() { return departureTime; }
        public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }
        public String getArrivalTime() { return arrivalTime; }
        public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }
        public String getDuration() { return duration; }
        public void setDuration(String duration) { this.duration = duration; }
        public Integer getStops() { return stops; }
        public void setStops(Integer stops) { this.stops = stops; }
        public String getLayoverDetails() { return layoverDetails; }
        public void setLayoverDetails(String layoverDetails) { this.layoverDetails = layoverDetails; }
        public String getBaggageAllowance() { return baggageAllowance; }
        public void setBaggageAllowance(String baggageAllowance) { this.baggageAllowance = baggageAllowance; }
        public String getFareFamily() { return fareFamily; }
        public void setFareFamily(String fareFamily) { this.fareFamily = fareFamily; }
        public boolean isRefundable() { return refundable; }
        public void setRefundable(boolean refundable) { this.refundable = refundable; }
        public String getChangePolicy() { return changePolicy; }
        public void setChangePolicy(String changePolicy) { this.changePolicy = changePolicy; }
        public BigDecimal getBaseFare() { return baseFare; }
        public void setBaseFare(BigDecimal baseFare) { this.baseFare = baseFare; }
        public BigDecimal getTaxes() { return taxes; }
        public void setTaxes(BigDecimal taxes) { this.taxes = taxes; }
        public BigDecimal getTotalFare() { return totalFare; }
        public void setTotalFare(BigDecimal totalFare) { this.totalFare = totalFare; }
        public String getCurrency() { return currency; }
        public void setCurrency(String currency) { this.currency = currency; }
        public String getExpiresAt() { return expiresAt; }
        public void setExpiresAt(String expiresAt) { this.expiresAt = expiresAt; }
    }

    public static class FlightSearchResponse {
        private ProviderStatusInfo provider;
        private List<FlightResult> results = List.of();

        public ProviderStatusInfo getProvider() { return provider; }
        public void setProvider(ProviderStatusInfo provider) { this.provider = provider; }
        public List<FlightResult> getResults() { return results; }
        public void setResults(List<FlightResult> results) { this.results = results; }
    }

    // ---- BUS ----
    public static class BusSearchRequest {
        private String originCity;
        private String destinationCity;
        private LocalDate departureDate;
        private Integer passengers = 1;

        public String getOriginCity() { return originCity; }
        public void setOriginCity(String originCity) { this.originCity = originCity; }
        public String getDestinationCity() { return destinationCity; }
        public void setDestinationCity(String destinationCity) { this.destinationCity = destinationCity; }
        public LocalDate getDepartureDate() { return departureDate; }
        public void setDepartureDate(LocalDate departureDate) { this.departureDate = departureDate; }
        public Integer getPassengers() { return passengers; }
        public void setPassengers(Integer passengers) { this.passengers = passengers; }
    }

    public static class BusResult {
        private String offerId;
        private String operatorName;
        private String busType;
        private boolean ac;
        private boolean sleeper;
        private String departureTime;
        private String arrivalTime;
        private String duration;
        private Integer availableSeats;
        private BigDecimal fare;
        private List<String> boardingPoints;
        private List<String> droppingPoints;
        private List<String> amenities;
        private String cancellationPolicy;

        public String getOfferId() { return offerId; }
        public void setOfferId(String offerId) { this.offerId = offerId; }
        public String getOperatorName() { return operatorName; }
        public void setOperatorName(String operatorName) { this.operatorName = operatorName; }
        public String getBusType() { return busType; }
        public void setBusType(String busType) { this.busType = busType; }
        public boolean isAc() { return ac; }
        public void setAc(boolean ac) { this.ac = ac; }
        public boolean isSleeper() { return sleeper; }
        public void setSleeper(boolean sleeper) { this.sleeper = sleeper; }
        public String getDepartureTime() { return departureTime; }
        public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }
        public String getArrivalTime() { return arrivalTime; }
        public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }
        public String getDuration() { return duration; }
        public void setDuration(String duration) { this.duration = duration; }
        public Integer getAvailableSeats() { return availableSeats; }
        public void setAvailableSeats(Integer availableSeats) { this.availableSeats = availableSeats; }
        public BigDecimal getFare() { return fare; }
        public void setFare(BigDecimal fare) { this.fare = fare; }
        public List<String> getBoardingPoints() { return boardingPoints; }
        public void setBoardingPoints(List<String> boardingPoints) { this.boardingPoints = boardingPoints; }
        public List<String> getDroppingPoints() { return droppingPoints; }
        public void setDroppingPoints(List<String> droppingPoints) { this.droppingPoints = droppingPoints; }
        public List<String> getAmenities() { return amenities; }
        public void setAmenities(List<String> amenities) { this.amenities = amenities; }
        public String getCancellationPolicy() { return cancellationPolicy; }
        public void setCancellationPolicy(String cancellationPolicy) { this.cancellationPolicy = cancellationPolicy; }
    }

    public static class BusSearchResponse {
        private ProviderStatusInfo provider;
        private List<BusResult> results = List.of();

        public ProviderStatusInfo getProvider() { return provider; }
        public void setProvider(ProviderStatusInfo provider) { this.provider = provider; }
        public List<BusResult> getResults() { return results; }
        public void setResults(List<BusResult> results) { this.results = results; }
    }

    // ---- CAB ----
    public static class CabSearchRequest {
        private String rideType = "OUTSTATION_ONE_WAY"; // AIRPORT_TRANSFER, LOCAL_CITY, OUTSTATION_ONE_WAY, OUTSTATION_ROUND_TRIP, HOURLY_RENTAL
        private String pickupLocation;
        private String dropLocation;
        private LocalDate pickupDate;
        private String pickupTime = "09:00";
        private LocalDate returnDate;
        private Integer passengers = 2;
        private String vehicleCategory;

        public String getRideType() { return rideType; }
        public void setRideType(String rideType) { this.rideType = rideType; }
        public String getPickupLocation() { return pickupLocation; }
        public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }
        public String getDropLocation() { return dropLocation; }
        public void setDropLocation(String dropLocation) { this.dropLocation = dropLocation; }
        public LocalDate getPickupDate() { return pickupDate; }
        public void setPickupDate(LocalDate pickupDate) { this.pickupDate = pickupDate; }
        public String getPickupTime() { return pickupTime; }
        public void setPickupTime(String pickupTime) { this.pickupTime = pickupTime; }
        public LocalDate getReturnDate() { return returnDate; }
        public void setReturnDate(LocalDate returnDate) { this.returnDate = returnDate; }
        public Integer getPassengers() { return passengers; }
        public void setPassengers(Integer passengers) { this.passengers = passengers; }
        public String getVehicleCategory() { return vehicleCategory; }
        public void setVehicleCategory(String vehicleCategory) { this.vehicleCategory = vehicleCategory; }
    }

    public static class CabResult {
        private String offerId;
        private String vehicleCategory;
        private String vehicleSample;
        private Integer passengerCapacity;
        private Integer luggageCapacity;
        private boolean ac;
        private Integer estimatedDistanceKm;
        private String estimatedDuration;
        private BigDecimal fare;
        private String fareType = "ESTIMATED"; // ESTIMATED or CONFIRMED_QUOTATION
        private Integer includedKm;
        private BigDecimal extraKmCharge;
        private BigDecimal driverCharge;
        private String tollParkingNote;
        private String cancellationPolicy;

        public String getOfferId() { return offerId; }
        public void setOfferId(String offerId) { this.offerId = offerId; }
        public String getVehicleCategory() { return vehicleCategory; }
        public void setVehicleCategory(String vehicleCategory) { this.vehicleCategory = vehicleCategory; }
        public String getVehicleSample() { return vehicleSample; }
        public void setVehicleSample(String vehicleSample) { this.vehicleSample = vehicleSample; }
        public Integer getPassengerCapacity() { return passengerCapacity; }
        public void setPassengerCapacity(Integer passengerCapacity) { this.passengerCapacity = passengerCapacity; }
        public Integer getLuggageCapacity() { return luggageCapacity; }
        public void setLuggageCapacity(Integer luggageCapacity) { this.luggageCapacity = luggageCapacity; }
        public boolean isAc() { return ac; }
        public void setAc(boolean ac) { this.ac = ac; }
        public Integer getEstimatedDistanceKm() { return estimatedDistanceKm; }
        public void setEstimatedDistanceKm(Integer estimatedDistanceKm) { this.estimatedDistanceKm = estimatedDistanceKm; }
        public String getEstimatedDuration() { return estimatedDuration; }
        public void setEstimatedDuration(String estimatedDuration) { this.estimatedDuration = estimatedDuration; }
        public BigDecimal getFare() { return fare; }
        public void setFare(BigDecimal fare) { this.fare = fare; }
        public String getFareType() { return fareType; }
        public void setFareType(String fareType) { this.fareType = fareType; }
        public Integer getIncludedKm() { return includedKm; }
        public void setIncludedKm(Integer includedKm) { this.includedKm = includedKm; }
        public BigDecimal getExtraKmCharge() { return extraKmCharge; }
        public void setExtraKmCharge(BigDecimal extraKmCharge) { this.extraKmCharge = extraKmCharge; }
        public BigDecimal getDriverCharge() { return driverCharge; }
        public void setDriverCharge(BigDecimal driverCharge) { this.driverCharge = driverCharge; }
        public String getTollParkingNote() { return tollParkingNote; }
        public void setTollParkingNote(String tollParkingNote) { this.tollParkingNote = tollParkingNote; }
        public String getCancellationPolicy() { return cancellationPolicy; }
        public void setCancellationPolicy(String cancellationPolicy) { this.cancellationPolicy = cancellationPolicy; }
    }

    public static class CabSearchResponse {
        private ProviderStatusInfo provider;
        private List<CabResult> results = List.of();

        public ProviderStatusInfo getProvider() { return provider; }
        public void setProvider(ProviderStatusInfo provider) { this.provider = provider; }
        public List<CabResult> getResults() { return results; }
        public void setResults(List<CabResult> results) { this.results = results; }
    }

    public static class ProviderBookingResult {
        private boolean confirmed;
        private String providerBookingRef;
        private String pnr;
        private String status;
        private String message;
        private Map<String, Object> rawMetadata;

        public boolean isConfirmed() { return confirmed; }
        public void setConfirmed(boolean confirmed) { this.confirmed = confirmed; }
        public String getProviderBookingRef() { return providerBookingRef; }
        public void setProviderBookingRef(String providerBookingRef) { this.providerBookingRef = providerBookingRef; }
        public String getPnr() { return pnr; }
        public void setPnr(String pnr) { this.pnr = pnr; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public Map<String, Object> getRawMetadata() { return rawMetadata; }
        public void setRawMetadata(Map<String, Object> rawMetadata) { this.rawMetadata = rawMetadata; }
    }
}
