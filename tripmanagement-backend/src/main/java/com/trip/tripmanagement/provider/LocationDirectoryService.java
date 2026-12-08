package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.provider.TransportProviderDtos.LocationSuggestion;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
public class LocationDirectoryService {

    private static final List<LocationSuggestion> RAILWAY_STATIONS = List.of(
        new LocationSuggestion("ADI", "Ahmedabad Junction", "Ahmedabad", "Gujarat", "STATION"),
        new LocationSuggestion("NDLS", "New Delhi", "New Delhi", "Delhi", "STATION"),
        new LocationSuggestion("DLI", "Old Delhi Junction", "Delhi", "Delhi", "STATION"),
        new LocationSuggestion("MMCT", "Mumbai Central", "Mumbai", "Maharashtra", "STATION"),
        new LocationSuggestion("CSMT", "Chhatrapati Shivaji Maharaj Terminus", "Mumbai", "Maharashtra", "STATION"),
        new LocationSuggestion("BDTS", "Bandra Terminus", "Mumbai", "Maharashtra", "STATION"),
        new LocationSuggestion("SBC", "KSR Bengaluru City Junction", "Bengaluru", "Karnataka", "STATION"),
        new LocationSuggestion("MAS", "Puratchi Thalaivar Dr. MGR Central", "Chennai", "Tamil Nadu", "STATION"),
        new LocationSuggestion("HWH", "Howrah Junction", "Kolkata", "West Bengal", "STATION"),
        new LocationSuggestion("KOAA", "Kolkata Chitpur", "Kolkata", "West Bengal", "STATION"),
        new LocationSuggestion("SC", "Secunderabad Junction", "Hyderabad", "Telangana", "STATION"),
        new LocationSuggestion("HYB", "Hyderabad Deccan", "Hyderabad", "Telangana", "STATION"),
        new LocationSuggestion("PUNE", "Pune Junction", "Pune", "Maharashtra", "STATION"),
        new LocationSuggestion("JP", "Jaipur Junction", "Jaipur", "Rajasthan", "STATION"),
        new LocationSuggestion("UDZ", "Udaipur City", "Udaipur", "Rajasthan", "STATION"),
        new LocationSuggestion("JU", "Jodhpur Junction", "Jodhpur", "Rajasthan", "STATION"),
        new LocationSuggestion("LKO", "Lucknow Charbagh NR", "Lucknow", "Uttar Pradesh", "STATION"),
        new LocationSuggestion("BSB", "Varanasi Junction", "Varanasi", "Uttar Pradesh", "STATION"),
        new LocationSuggestion("PNBE", "Patna Junction", "Patna", "Bihar", "STATION"),
        new LocationSuggestion("BPL", "Bhopal Junction", "Bhopal", "Madhya Pradesh", "STATION"),
        new LocationSuggestion("INDB", "Indore Junction", "Indore", "Madhya Pradesh", "STATION"),
        new LocationSuggestion("BRC", "Vadodara Junction", "Vadodara", "Gujarat", "STATION"),
        new LocationSuggestion("ST", "Surat", "Surat", "Gujarat", "STATION"),
        new LocationSuggestion("MAO", "Madgaon Junction", "Goa", "Goa", "STATION"),
        new LocationSuggestion("ERS", "Ernakulam Junction", "Kochi", "Kerala", "STATION"),
        new LocationSuggestion("TVC", "Thiruvananthapuram Central", "Thiruvananthapuram", "Kerala", "STATION"),
        new LocationSuggestion("CDG", "Chandigarh Junction", "Chandigarh", "Chandigarh", "STATION"),
        new LocationSuggestion("ASR", "Amritsar Junction", "Amritsar", "Punjab", "STATION"),
        new LocationSuggestion("HW", "Haridwar Junction", "Haridwar", "Uttarakhand", "STATION"),
        new LocationSuggestion("DDN", "Dehradun", "Dehradun", "Uttarakhand", "STATION"),
        new LocationSuggestion("NJP", "New Jalpaiguri", "Siliguri", "West Bengal", "STATION"),
        new LocationSuggestion("VSKP", "Visakhapatnam Junction", "Visakhapatnam", "Andhra Pradesh", "STATION"),
        new LocationSuggestion("BBS", "Bhubaneswar", "Bhubaneswar", "Odisha", "STATION"),
        new LocationSuggestion("GHY", "Guwahati", "Guwahati", "Assam", "STATION")
    );

    private static final List<LocationSuggestion> AIRPORTS = List.of(
        new LocationSuggestion("DEL", "Indira Gandhi International Airport", "New Delhi", "Delhi", "AIRPORT"),
        new LocationSuggestion("BOM", "Chhatrapati Shivaji Maharaj International Airport", "Mumbai", "Maharashtra", "AIRPORT"),
        new LocationSuggestion("BLR", "Kempegowda International Airport", "Bengaluru", "Karnataka", "AIRPORT"),
        new LocationSuggestion("MAA", "Chennai International Airport", "Chennai", "Tamil Nadu", "AIRPORT"),
        new LocationSuggestion("CCU", "Netaji Subhas Chandra Bose International Airport", "Kolkata", "West Bengal", "AIRPORT"),
        new LocationSuggestion("HYD", "Rajiv Gandhi International Airport", "Hyderabad", "Telangana", "AIRPORT"),
        new LocationSuggestion("AMD", "Sardar Vallabhbhai Patel International Airport", "Ahmedabad", "Gujarat", "AIRPORT"),
        new LocationSuggestion("PNQ", "Pune Airport", "Pune", "Maharashtra", "AIRPORT"),
        new LocationSuggestion("GOI", "Dabolim Airport", "Goa", "Goa", "AIRPORT"),
        new LocationSuggestion("GOX", "Manohar International Airport (Mopa)", "Goa", "Goa", "AIRPORT"),
        new LocationSuggestion("COK", "Cochin International Airport", "Kochi", "Kerala", "AIRPORT"),
        new LocationSuggestion("JAI", "Jaipur International Airport", "Jaipur", "Rajasthan", "AIRPORT"),
        new LocationSuggestion("UDR", "Maharana Pratap Airport", "Udaipur", "Rajasthan", "AIRPORT"),
        new LocationSuggestion("LKO", "Chaudhary Charan Singh International Airport", "Lucknow", "Uttar Pradesh", "AIRPORT"),
        new LocationSuggestion("VNS", "Lal Bahadur Shastri International Airport", "Varanasi", "Uttar Pradesh", "AIRPORT"),
        new LocationSuggestion("SXR", "Sheikh ul-Alam International Airport", "Srinagar", "Jammu & Kashmir", "AIRPORT"),
        new LocationSuggestion("IXL", "Kushok Bakula Rimpochee Airport", "Leh", "Ladakh", "AIRPORT"),
        new LocationSuggestion("IXZ", "Veer Savarkar International Airport", "Port Blair", "Andaman & Nicobar", "AIRPORT"),
        new LocationSuggestion("IXB", "Bagdogra International Airport", "Siliguri", "West Bengal", "AIRPORT"),
        new LocationSuggestion("DED", "Jolly Grant Airport", "Dehradun", "Uttarakhand", "AIRPORT"),
        new LocationSuggestion("DXB", "Dubai International Airport", "Dubai", "UAE", "AIRPORT"),
        new LocationSuggestion("SIN", "Singapore Changi Airport", "Singapore", "Singapore", "AIRPORT"),
        new LocationSuggestion("BKK", "Suvarnabhumi Airport", "Bangkok", "Thailand", "AIRPORT")
    );

    private static final List<LocationSuggestion> CITIES = List.of(
        new LocationSuggestion("DEL", "Delhi / New Delhi", "New Delhi", "Delhi", "CITY"),
        new LocationSuggestion("BOM", "Mumbai", "Mumbai", "Maharashtra", "CITY"),
        new LocationSuggestion("BLR", "Bengaluru", "Bengaluru", "Karnataka", "CITY"),
        new LocationSuggestion("HYD", "Hyderabad", "Hyderabad", "Telangana", "CITY"),
        new LocationSuggestion("AMD", "Ahmedabad", "Ahmedabad", "Gujarat", "CITY"),
        new LocationSuggestion("PNQ", "Pune", "Pune", "Maharashtra", "CITY"),
        new LocationSuggestion("JAI", "Jaipur", "Jaipur", "Rajasthan", "CITY"),
        new LocationSuggestion("UDZ", "Udaipur", "Udaipur", "Rajasthan", "CITY"),
        new LocationSuggestion("GOA", "Goa (Panaji / Madgaon)", "Goa", "Goa", "CITY"),
        new LocationSuggestion("COK", "Kochi", "Kochi", "Kerala", "CITY"),
        new LocationSuggestion("MNL", "Manali", "Manali", "Himachal Pradesh", "CITY"),
        new LocationSuggestion("SML", "Shimla", "Shimla", "Himachal Pradesh", "CITY"),
        new LocationSuggestion("RSK", "Rishikesh", "Rishikesh", "Uttarakhand", "CITY"),
        new LocationSuggestion("VNS", "Varanasi", "Varanasi", "Uttar Pradesh", "CITY"),
        new LocationSuggestion("MAA", "Chennai", "Chennai", "Tamil Nadu", "CITY"),
        new LocationSuggestion("CCU", "Kolkata", "Kolkata", "West Bengal", "CITY"),
        new LocationSuggestion("CDG", "Chandigarh", "Chandigarh", "Chandigarh", "CITY"),
        new LocationSuggestion("STV", "Surat", "Surat", "Gujarat", "CITY"),
        new LocationSuggestion("BRC", "Vadodara", "Vadodara", "Gujarat", "CITY"),
        new LocationSuggestion("IDR", "Indore", "Indore", "Madhya Pradesh", "CITY"),
        new LocationSuggestion("BHO", "Bhopal", "Bhopal", "Madhya Pradesh", "CITY")
    );

    public List<LocationSuggestion> searchLocations(String mode, String query) {
        List<LocationSuggestion> source = switch (mode == null ? "" : mode.trim().toUpperCase(Locale.ROOT)) {
            case "TRAIN", "TRAINS" -> RAILWAY_STATIONS;
            case "FLIGHT", "FLIGHTS" -> AIRPORTS;
            case "BUS", "BUSES", "CAB", "CABS" -> CITIES;
            default -> RAILWAY_STATIONS;
        };
        if (query == null || query.isBlank()) {
            return source.stream().limit(12).toList();
        }
        String q = query.trim().toLowerCase(Locale.ROOT);
        return source.stream()
                .filter(loc -> loc.getCode().toLowerCase(Locale.ROOT).contains(q)
                        || loc.getName().toLowerCase(Locale.ROOT).contains(q)
                        || loc.getCity().toLowerCase(Locale.ROOT).contains(q)
                        || loc.getState().toLowerCase(Locale.ROOT).contains(q))
                .limit(15)
                .toList();
    }
}
