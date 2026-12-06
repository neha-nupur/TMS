package com.trip.tripmanagement.repository;

import com.trip.tripmanagement.entity.BookingTraveler;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingTravelerRepository extends JpaRepository<BookingTraveler, Integer> {
    List<BookingTraveler> findByBookingBookingId(Integer bookingId);
}
