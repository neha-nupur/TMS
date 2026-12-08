package com.trip.tripmanagement.provider;

import com.trip.tripmanagement.entity.TransportBooking;
import com.trip.tripmanagement.entity.TransportPassenger;
import com.trip.tripmanagement.provider.TransportProviderDtos.*;
import java.util.List;

public interface TrainProvider extends TransportProvider {
    TrainSearchResponse searchTrains(TrainSearchRequest request);
    ProviderBookingResult bookTrain(TransportBooking booking, List<TransportPassenger> passengers);
    ProviderBookingResult cancelTrain(TransportBooking booking, String reason);
}
