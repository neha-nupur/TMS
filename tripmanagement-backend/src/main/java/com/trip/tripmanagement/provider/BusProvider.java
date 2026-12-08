package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.entity.TransportPassenger;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import java.util.List;

public interface BusProvider extends TransportProvider {
    BusSearchResponse searchBuses(BusSearchRequest request);
    ProviderBookingResult bookBus(TransportBooking booking, List<TransportPassenger> passengers);
    ProviderBookingResult cancelBus(TransportBooking booking, String reason);
}
