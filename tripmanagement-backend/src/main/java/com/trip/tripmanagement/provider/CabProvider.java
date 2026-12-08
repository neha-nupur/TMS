package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;

public interface CabProvider extends TransportProvider {
    CabSearchResponse searchCabs(CabSearchRequest request);
    ProviderBookingResult bookCab(TransportBooking booking);
    ProviderBookingResult cancelCab(TransportBooking booking, String reason);
}
