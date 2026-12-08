package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.entity.TransportPassenger;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import java.util.List;

public interface FlightProvider extends TransportProvider {
    FlightSearchResponse searchFlights(FlightSearchRequest request);
    FlightResult revalidateOffer(String offerId);
    ProviderBookingResult bookFlight(TransportBooking booking, List<TransportPassenger> passengers);
    ProviderBookingResult cancelFlight(TransportBooking booking, String reason);
}
