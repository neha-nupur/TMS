package com.trip.tripmanagement.provider.railway;

import com.fasterxml.jackson.databind.JsonNode;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class RailwayResponseMapper {

    private static final Map<String, String> CLASS_NAMES = Map.of(
            "1A", "First AC",
            "2A", "Second AC",
            "3A", "Third AC",
            "3E", "AC 3 Economy",
            "SL", "Sleeper",
            "CC", "AC Chair Car",
            "EC", "Exec. Chair Car",
            "2S", "Second Sitting"
    );

    public List<LocationSuggestion> mapStations(JsonNode root) {
        JsonNode data = unwrapDataArray(root);
        List<LocationSuggestion> list = new ArrayList<>();
        for (JsonNode n : data) {
            String code = text(n, "code", "station_code", "stationCode");
            String name = text(n, "name", "station_name", "stationName");
            if (code != null && name != null) {
                list.add(new LocationSuggestion(
                        code.toUpperCase(),
                        name,
                        textOr(n, name, "city", "state"),
                        textOr(n, "", "state", "zone"),
                        "STATION"
                ));
            }
        }
        return list;
    }

    public List<TrainResult> mapTrains(JsonNode root, String journeyDate, String quota) {
        JsonNode data = unwrapDataArray(root);
        List<TrainResult> results = new ArrayList<>();
        for (JsonNode n : data) {
            TrainResult tr = new TrainResult();
            String trainNo = text(n, "trainNo", "train_number", "trainNumber", "number", "train_no");
            String trainName = text(n, "trainName", "train_name", "name");
            if (trainNo == null) continue;

            tr.setOfferId("RAIL-" + trainNo + "-" + journeyDate);
            tr.setTrainNumber(trainNo);
            tr.setTrainName(trainName != null ? trainName : "Train " + trainNo);
            tr.setTrainType(text(n, "trainType", "train_type", "type"));

            tr.setDepartureStationCode(text(n, "fromStation", "from_station_code", "fromStationCode", "from", "source_code"));
            tr.setDepartureStationName(text(n, "fromStationName", "from_station_name", "source_name"));
            tr.setArrivalStationCode(text(n, "toStation", "to_station_code", "toStationCode", "to", "destination_code"));
            tr.setArrivalStationName(text(n, "toStationName", "to_station_name", "destination_name"));

            tr.setDepartureTime(text(n, "departure", "from_std", "departure_time", "departureTime", "std"));
            tr.setArrivalTime(text(n, "arrival", "to_sta", "arrival_time", "arrivalTime", "sta"));
            tr.setDepartureDate(textOr(n, journeyDate, "from_day_date", "departureDate"));
            tr.setArrivalDate(textOr(n, journeyDate, "to_day_date", "arrivalDate"));
            tr.setDuration(text(n, "durationStr", "duration", "travel_time", "travelTime"));
            if (n.has("durationMin") && n.get("durationMin").isNumber()) {
                tr.setDurationMinutes(n.get("durationMin").asInt());
            }

            List<String> days = new ArrayList<>();
            JsonNode runDays = n.path("runningDays");
            if (!runDays.isArray()) runDays = n.path("run_days");
            if (runDays.isArray()) {
                runDays.forEach(d -> days.add(d.asText()));
            }
            tr.setRunningDays(days);

            List<TrainClassAvailability> classList = new ArrayList<>();
            JsonNode clsNode = n.path("classes");
            if (!clsNode.isArray()) clsNode = n.path("class_type");
            if (clsNode.isArray()) {
                for (JsonNode c : clsNode) {
                    if (c.isTextual()) {
                        TrainClassAvailability ca = new TrainClassAvailability();
                        String code = c.asText().toUpperCase();
                        ca.setClassCode(code);
                        ca.setClassName(CLASS_NAMES.getOrDefault(code, code));
                        ca.setAvailabilityStatus("UNKNOWN");
                        ca.setStatusText("Click to check availability");
                        ca.setQuota(quota);
                        ca.setLastUpdated(LocalDateTime.now().toString());
                        classList.add(ca);
                    } else if (c.isObject()) {
                        classList.add(mapSingleClass(c, quota));
                    }
                }
            }
            tr.setClasses(classList);
            tr.setCancellationPolicy("Official IRCTC cancellation & refund rules apply when booked via IRCTC.");
            results.add(tr);
        }
        return results;
    }

    public List<TrainRouteStop> mapSchedule(JsonNode root) {
        JsonNode data = root.path("data");
        if (data.isObject() && data.has("stations")) data = data.path("stations");
        else if (data.isObject() && data.has("route")) data = data.path("route");
        else if (data.isObject() && data.has("stops")) data = data.path("stops");
        else if (!data.isArray()) data = unwrapDataArray(root);

        List<TrainRouteStop> stops = new ArrayList<>();
        for (JsonNode n : data) {
            TrainRouteStop s = new TrainRouteStop();
            s.setStationCode(text(n, "stationCode", "station_code", "code"));
            s.setStationName(text(n, "stationName", "station_name", "name"));
            s.setArrivalTime(text(n, "arrivalTime", "arrival_time", "arrival", "sta", "arr"));
            s.setDepartureTime(text(n, "departureTime", "departure_time", "departure", "std", "dep"));
            s.setHaltDuration(text(n, "haltTime", "halt_time", "haltDuration", "halt"));
            if (n.has("day")) s.setDayNumber(n.path("day").asInt(1));
            if (n.has("distance") || n.has("distanceKm") || n.has("distance_from_source")) {
                int dist = n.has("distanceKm") ? n.path("distanceKm").asInt(0)
                        : n.has("distance") ? n.path("distance").asInt(0)
                        : n.path("distance_from_source").asInt(0);
                s.setDistanceKm(dist);
            }
            stops.add(s);
        }
        return stops;
    }

    public Map<String, Object> mapAvailability(JsonNode root, String trainNumber, String travelClass, String quota) {
        List<Map<String, Object>> calendar = new ArrayList<>();
        String primaryStatus = null;
        String primaryType = "UNKNOWN";

        JsonNode availArr = root.path("availability");
        if (!availArr.isArray()) availArr = root.path("data").path("availability");
        if (availArr.isArray()) {
            for (JsonNode item : availArr) {
                String st = text(item, "status", "current_status");
                String tp = text(item, "type");
                String dt = text(item, "date");
                if (primaryStatus == null && st != null) {
                    primaryStatus = st;
                    primaryType = tp != null ? normalizeAvailability(tp + " " + st) : normalizeAvailability(st);
                }
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("date", dt);
                entry.put("status", st);
                entry.put("type", tp);
                entry.put("currentBooking", text(item, "currentBooking"));
                calendar.add(entry);
            }
        } else {
            JsonNode data = root.path("data");
            if (data.isMissingNode() || data.isNull()) data = root;
            primaryStatus = text(data, "current_status", "status", "availability", "availabilityStatus");
            primaryType = normalizeAvailability(primaryStatus);
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("trainNumber", trainNumber);
        out.put("travelClass", travelClass);
        out.put("quota", quota);
        out.put("availabilityStatus", primaryType);
        out.put("statusText", primaryStatus != null ? primaryStatus : "Availability temporarily unavailable");
        out.put("calendar", calendar);
        out.put("retrievedAt", textOr(root, LocalDateTime.now().toString(), "syncedAt"));
        out.put("cached", false);
        return out;
    }

    public Map<String, Object> mapFare(JsonNode root, String trainNumber, String travelClass, String quota) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("trainNumber", trainNumber);
        out.put("travelClass", travelClass);
        out.put("quota", quota);
        out.put("retrievedAt", LocalDateTime.now().toString());

        JsonNode faresArr = root.path("fares");
        if (!faresArr.isArray()) faresArr = root.path("data").path("fares");

        List<Map<String, Object>> allFares = new ArrayList<>();
        if (faresArr.isArray()) {
            for (JsonNode f : faresArr) {
                Map<String, Object> entry = new LinkedHashMap<>();
                String clsCode = textOr(f, "", "class", "classCode").toUpperCase();
                entry.put("classCode", clsCode);
                entry.put("className", textOr(f, CLASS_NAMES.getOrDefault(clsCode, clsCode), "className"));
                entry.put("totalFare", number(f, "totalFare", "total_fare", "fare"));
                JsonNode br = f.path("breakup");
                entry.put("baseFare", number(br, "baseFare", "base_fare"));
                entry.put("reservationCharge", number(br, "reservationCharge", "reservation_charge"));
                entry.put("superfastCharge", number(br, "superfastCharge", "superfast_charge"));
                entry.put("gst", number(br, "gst", "service_tax"));
                entry.put("cateringCharge", number(br, "cateringCharge"));
                allFares.add(entry);

                if (travelClass != null && !travelClass.equalsIgnoreCase("all") && clsCode.equalsIgnoreCase(travelClass)) {
                    out.put("totalFare", entry.get("totalFare"));
                    out.put("baseFare", entry.get("baseFare"));
                    out.put("reservationCharge", entry.get("reservationCharge"));
                    out.put("superfastCharge", entry.get("superfastCharge"));
                    out.put("gst", entry.get("gst"));
                }
            }
        }
        out.put("fares", allFares);

        List<TrainClassAvailability> availableClasses = new ArrayList<>();
        JsonNode availCls = root.path("availableClasses");
        if (availCls.isArray()) {
            for (JsonNode ac : availCls) {
                String code = textOr(ac, "", "code", "class").toUpperCase();
                if (!code.isBlank()) {
                    TrainClassAvailability ca = new TrainClassAvailability();
                    ca.setClassCode(code);
                    ca.setClassName(textOr(ac, CLASS_NAMES.getOrDefault(code, code), "name"));
                    ca.setAvailabilityStatus("UNKNOWN");
                    ca.setStatusText("Click to check availability");
                    ca.setQuota(quota);
                    allFares.stream()
                            .filter(m -> code.equalsIgnoreCase(String.valueOf(m.get("classCode"))) && m.get("totalFare") != null)
                            .findFirst()
                            .ifPresent(m -> ca.setFare((BigDecimal) m.get("totalFare")));
                    ca.setLastUpdated(LocalDateTime.now().toString());
                    availableClasses.add(ca);
                }
            }
        }
        out.put("availableClasses", availableClasses);
        return out;
    }

    private TrainClassAvailability mapSingleClass(JsonNode c, String defaultQuota) {
        TrainClassAvailability ca = new TrainClassAvailability();
        String code = textOr(c, "SL", "class", "classCode", "code").toUpperCase();
        ca.setClassCode(code);
        ca.setClassName(CLASS_NAMES.getOrDefault(code, code));
        if (c.has("fare") && !c.path("fare").isNull()) {
            ca.setFare(new BigDecimal(c.path("fare").asText("0")));
        }
        String raw = text(c, "status", "availability", "current_status");
        ca.setAvailabilityStatus(normalizeAvailability(raw));
        ca.setStatusText(raw != null ? raw : "Check availability");
        ca.setQuota(textOr(c, defaultQuota, "quota"));
        ca.setLastUpdated(LocalDateTime.now().toString());
        return ca;
    }

    public static String normalizeAvailability(String raw) {
        if (raw == null || raw.isBlank()) return "UNKNOWN";
        String u = raw.trim().toUpperCase(Locale.ROOT);
        if (u.contains("AVAILABLE") || u.startsWith("CURR_AVBL")) return "AVAILABLE";
        if (u.contains("RAC")) return "RAC";
        if (u.contains("WL") || u.contains("WAITLIST")) return "WAITLIST";
        if (u.contains("REGRET")) return "REGRET";
        if (u.contains("NOT AVAILABLE") || u.contains("TRAIN DEPARTED") || u.contains("CANCEL")) return "NOT_AVAILABLE";
        return "UNKNOWN";
    }

    private JsonNode unwrapDataArray(JsonNode root) {
        if (root == null) return com.fasterxml.jackson.databind.node.JsonNodeFactory.instance.arrayNode();
        if (root.isArray()) return root;
        JsonNode d = root.path("data");
        if (d.isArray()) return d;
        if (d.path("trains").isArray()) return d.path("trains");
        if (d.path("stations").isArray()) return d.path("stations");
        return com.fasterxml.jackson.databind.node.JsonNodeFactory.instance.arrayNode();
    }

    private static String text(JsonNode n, String... keys) {
        for (String k : keys) {
            if (n.has(k) && !n.get(k).isNull()) {
                String v = n.get(k).asText();
                if (!v.isBlank()) return v;
            }
        }
        return null;
    }

    private static String textOr(JsonNode n, String fallback, String... keys) {
        String v = text(n, keys);
        return v != null ? v : fallback;
    }

    private static BigDecimal number(JsonNode n, String... keys) {
        for (String k : keys) {
            if (n.has(k) && n.get(k).isNumber()) {
                return n.get(k).decimalValue();
            }
        }
        return null;
    }
}
