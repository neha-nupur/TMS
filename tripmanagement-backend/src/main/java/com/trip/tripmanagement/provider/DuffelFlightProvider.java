package com.trip.tripmanagement.provider;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.entity.TransportPassenger;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class DuffelFlightProvider implements FlightProvider {

    private final String apiToken;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public DuffelFlightProvider(
            @Value("${app.provider.flight.duffel-token:}") String apiToken,
            ObjectMapper objectMapper) {
        this.apiToken = apiToken == null ? "" : apiToken.trim();
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    }

    @Override
    public String getCode() { return "DUFFEL_AIR"; }

    @Override
    public String getMode() { return "FLIGHT"; }

    @Override
    public String getDisplayName() { return "Duffel Flight Aggregator"; }

    @Override
    public boolean isConfigured() { return !apiToken.isBlank(); }

    @Override
    public String getEnvironment() {
        if (!isConfigured()) return "DISABLED";
        return apiToken.startsWith("duffel_test_") ? "SANDBOX" : "PRODUCTION";
    }

    @Override
    public boolean isAuthorizationRequired() { return !isConfigured(); }

    @Override
    public String getOfficialHandoffUrl() { return "https://duffel.com/"; }

    @Override
    public String getStatusMessage() {
        if (!isConfigured()) {
            return "Live flight search requires DUFFEL_API_TOKEN (duffel_test_* for Sandbox or duffel_live_* for Production).";
        }
        return "Connected to Duffel API (" + getEnvironment() + ").";
    }

    @Override
    public ProviderStatusInfo getStatusInfo() {
        ProviderStatusInfo info = new ProviderStatusInfo();
        info.setProviderCode(getCode());
        info.setProviderName(getDisplayName());
        info.setMode(getMode());
        info.setConfigured(isConfigured());
        info.setEnvironment(getEnvironment());
        info.setAuthorizationRequired(isAuthorizationRequired());
        info.setSupportsDirectBooking(isConfigured());
        info.setOfficialHandoffUrl(getOfficialHandoffUrl());
        info.setStatusMessage(getStatusMessage());
        info.setSupportedFilters(List.of("NON_STOP", "ONE_STOP", "CABIN_CLASS", "AIRLINE", "REFUNDABLE", "PRICE_RANGE"));
        info.setLastUpdated(LocalDateTime.now().toString());
        return info;
    }

    @Override
    public FlightSearchResponse searchFlights(FlightSearchRequest request) {
        FlightSearchResponse resp = new FlightSearchResponse();
        resp.setProvider(getStatusInfo());
        if (!isConfigured()) {
            return resp;
        }
        try {
            List<Map<String, Object>> slices = new ArrayList<>();
            slices.add(Map.of(
                    "origin", request.getOrigin().trim().toUpperCase(),
                    "destination", request.getDestination().trim().toUpperCase(),
                    "departure_date", request.getDepartureDate().toString()
            ));
            if ("ROUND_TRIP".equalsIgnoreCase(request.getTripType()) && request.getReturnDate() != null) {
                slices.add(Map.of(
                        "origin", request.getDestination().trim().toUpperCase(),
                        "destination", request.getOrigin().trim().toUpperCase(),
                        "departure_date", request.getReturnDate().toString()
                ));
            }
            List<Map<String, Object>> passengers = new ArrayList<>();
            int adults = Math.max(1, request.getAdults() == null ? 1 : request.getAdults());
            for (int i = 0; i < adults; i++) passengers.add(Map.of("type", "adult"));
            int children = Math.max(0, request.getChildren() == null ? 0 : request.getChildren());
            for (int i = 0; i < children; i++) passengers.add(Map.of("type", "child"));
            int infants = Math.max(0, request.getInfants() == null ? 0 : request.getInfants());
            for (int i = 0; i < infants; i++) passengers.add(Map.of("type", "infant_without_seat"));

            Map<String, Object> body = Map.of("data", Map.of(
                    "slices", slices,
                    "passengers", passengers,
                    "cabin_class", request.getCabinClass() == null ? "economy" : request.getCabinClass().toLowerCase()
            ));

            HttpRequest httpReq = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.duffel.com/air/offer_requests?return_offers=true"))
                    .header("Authorization", "Bearer " + apiToken)
                    .header("Duffel-Version", "v2")
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(20))
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> httpRes = httpClient.send(httpReq, HttpResponse.BodyHandlers.ofString());
            if (httpRes.statusCode() >= 200 && httpRes.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(httpRes.body());
                JsonNode offers = root.path("data").path("offers");
                List<FlightResult> list = new ArrayList<>();
                for (JsonNode offer : offers) {
                    list.add(mapOffer(offer));
                    if (list.size() >= 25) break;
                }
                resp.setResults(list);
            } else {
                resp.getProvider().setStatusMessage("Duffel API returned HTTP " + httpRes.statusCode());
            }
        } catch (Exception ex) {
            resp.getProvider().setStatusMessage("Flight provider request failed: " + ex.getMessage());
        }
        return resp;
    }

    @Override
    public FlightResult revalidateOffer(String offerId) {
        if (!isConfigured() || offerId == null || offerId.isBlank()) return null;
        try {
            HttpRequest httpReq = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.duffel.com/air/offers/" + offerId))
                    .header("Authorization", "Bearer " + apiToken)
                    .header("Duffel-Version", "v2")
                    .timeout(Duration.ofSeconds(15))
                    .GET()
                    .build();
            HttpResponse<String> httpRes = httpClient.send(httpReq, HttpResponse.BodyHandlers.ofString());
            if (httpRes.statusCode() >= 200 && httpRes.statusCode() < 300) {
                JsonNode offer = objectMapper.readTree(httpRes.body()).path("data");
                return mapOffer(offer);
            }
        } catch (Exception ignored) {}
        return null;
    }

    @Override
    public ProviderBookingResult bookFlight(TransportBooking booking, List<TransportPassenger> passengers) {
        ProviderBookingResult res = new ProviderBookingResult();
        if (!isConfigured()) {
            res.setConfirmed(false);
            res.setStatus("BOOKING_PENDING");
            res.setMessage("Duffel API token is not configured.");
            return res;
        }
        res.setConfirmed(false);
        res.setStatus("BOOKING_PENDING");
        res.setMessage("Order creation requires verified Duffel offer & passenger payload matching Duffel /air/orders schema.");
        return res;
    }

    @Override
    public ProviderBookingResult cancelFlight(TransportBooking booking, String reason) {
        ProviderBookingResult res = new ProviderBookingResult();
        res.setConfirmed(false);
        res.setStatus("CANCELLED");
        res.setMessage("Cancellation recorded; provider cancellation sync requires live Duffel order reference.");
        return res;
    }

    private FlightResult mapOffer(JsonNode offer) {
        FlightResult f = new FlightResult();
        f.setOfferId(offer.path("id").asText());
        f.setCurrency(offer.path("total_currency").asText("INR"));
        f.setTotalFare(new BigDecimal(offer.path("total_amount").asText("0")));
        f.setBaseFare(new BigDecimal(offer.path("base_amount").asText("0")));
        f.setTaxes(new BigDecimal(offer.path("tax_amount").asText("0")));
        f.setExpiresAt(offer.path("expires_at").asText(null));
        JsonNode owner = offer.path("owner");
        f.setAirlineName(owner.path("name").asText("Airline"));
        f.setAirlineCode(owner.path("iata_code").asText(""));
        f.setAirlineLogoUrl(owner.path("logo_symbol_url").asText(null));
        JsonNode firstSlice = offer.path("slices").path(0);
        f.setDuration(firstSlice.path("duration").asText(""));
        JsonNode segs = firstSlice.path("segments");
        if (segs.isArray() && !segs.isEmpty()) {
            JsonNode firstSeg = segs.get(0);
            JsonNode lastSeg = segs.get(segs.size() - 1);
            f.setOriginAirport(firstSeg.path("origin").path("iata_code").asText());
            f.setDestinationAirport(lastSeg.path("destination").path("iata_code").asText());
            f.setDepartureTime(firstSeg.path("departing_at").asText());
            f.setArrivalTime(lastSeg.path("arriving_at").asText());
            f.setFlightNumber(firstSeg.path("marketing_carrier").path("iata_code").asText("")
                    + firstSeg.path("marketing_carrier_flight_number").asText(""));
            f.setStops(Math.max(0, segs.size() - 1));
        }
        f.setRefundable(offer.path("conditions").path("refund_before_departure").path("allowed").asBoolean(false));
        f.setChangePolicy(offer.path("conditions").path("change_before_departure").path("allowed").asBoolean(false)
                ? "Changes allowed (fee may apply)" : "Non-changeable");
        f.setBaggageAllowance("See fare rules");
        f.setFareFamily(offer.path("slices").path(0).path("fare_brand_name").asText("Standard"));
        return f;
    }
}
