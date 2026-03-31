package com.trip.tripmanagement.service;

import com.trip.tripmanagement.entity.Booking;
import com.trip.tripmanagement.entity.Trip;
import com.trip.tripmanagement.entity.User;
import com.trip.tripmanagement.repository.BookingRepository;
import com.trip.tripmanagement.repository.TripRepository;
import com.trip.tripmanagement.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final TripRepository tripRepository;

    public BookingService(BookingRepository bookingRepository, UserRepository userRepository, TripRepository tripRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.tripRepository = tripRepository;
    }

    // CREATE
    public Booking create(Booking booking) {
        if (booking.getUser() == null || booking.getUser().getUserId() == null) {
            throw new RuntimeException("Validation Error: User reference or ID is missing from the booking request.");
        }

        if (booking.getTrip() == null || booking.getTrip().getTripId() == null) {
            throw new RuntimeException("Validation Error: Trip reference or ID is missing from the booking request.");
        }

        // Fetch the user and trip from DB to ensure they are managed by JPA/Hibernate
        User user = userRepository.findById(booking.getUser().getUserId())
                .orElseThrow(() -> new RuntimeException("System Error: Authenticated user (ID: " + booking.getUser().getUserId() + ") was not found in the records."));
        
        Trip trip = tripRepository.findById(booking.getTrip().getTripId())
                .orElseThrow(() -> new RuntimeException("Adventure Error: The requested trip (ID: " + booking.getTrip().getTripId() + ") is no longer available in our inventory."));

        // Associate the fetched entities with the booking
        booking.setUser(user);
        booking.setTrip(trip);

        return bookingRepository.save(booking);
    }

    // GET ALL
    public List<Booking> getAll() {
        return bookingRepository.findAll();
    }

    // GET BY ID
    public Booking getById(Integer id) {
        return bookingRepository.findById(id).orElse(null);
    }

    // UPDATE
    // UPDATE
    public Booking update(Integer id, Booking updatedBooking) {

        Optional<Booking> optional = bookingRepository.findById(id);

        if (optional.isPresent()) {

            Booking booking = optional.get();

            booking.setUser(updatedBooking.getUser());
            booking.setTrip(updatedBooking.getTrip());
            booking.setBookingDate(updatedBooking.getBookingDate());
            booking.setBookingStatus(updatedBooking.getBookingStatus());

            return bookingRepository.save(booking);
        }

        return null;
    }

    // PATCH
    // PATCH
    public Booking patch(Integer id, Booking updatedBooking) {

        Optional<Booking> optional = bookingRepository.findById(id);

        if (optional.isPresent()) {

            Booking booking = optional.get();

            if (updatedBooking.getUser() != null)
                booking.setUser(updatedBooking.getUser());

            if (updatedBooking.getTrip() != null)
                booking.setTrip(updatedBooking.getTrip());

            if (updatedBooking.getBookingDate() != null)
                booking.setBookingDate(updatedBooking.getBookingDate());

            if (updatedBooking.getBookingStatus() != null)
                booking.setBookingStatus(updatedBooking.getBookingStatus());

            return bookingRepository.save(booking);
        }

        return null;
    }

    // GET BY USER ID
    public List<Booking> getByUserId(Integer userId) {
        return bookingRepository.findByUserUserId(userId);
    }

    // DELETE
    public void delete(Integer id) {
        bookingRepository.deleteById(id);
    }
}