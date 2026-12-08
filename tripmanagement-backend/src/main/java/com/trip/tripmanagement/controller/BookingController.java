package com.trip.tripmanagement.controller;

import com.trip.tripmanagement.dto.BookingDtos.*;
import com.trip.tripmanagement.entity.Booking;
import com.trip.tripmanagement.service.BookingService;
import com.trip.tripmanagement.service.BookingWorkflowService;
import com.trip.tripmanagement.service.TicketPdfService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final BookingWorkflowService bookingWorkflowService;
    private final TicketPdfService ticketPdfService;

    public BookingController(BookingService bookingService, BookingWorkflowService bookingWorkflowService, TicketPdfService ticketPdfService) {
        this.bookingService = bookingService;
        this.bookingWorkflowService = bookingWorkflowService;
        this.ticketPdfService = ticketPdfService;
    }

    @PostMapping("/from-plan")
    public ResponseEntity<BookingDetailResponse> createFromPlan(
            Authentication auth,
            @Valid @RequestBody CreateBookingFromPlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingWorkflowService.createBookingFromPlan(auth.getName(), request));
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<BookingDetailResponse>> getMyBookings(Authentication auth) {
        return ResponseEntity.ok(bookingWorkflowService.getMyBookings(auth.getName()));
    }

    @GetMapping("/{id}/detail")
    public ResponseEntity<BookingDetailResponse> getDetail(Authentication auth, @PathVariable Integer id) {
        return ResponseEntity.ok(bookingWorkflowService.getBookingDetail(auth.getName(), id));
    }

    @GetMapping(value = "/{id}/ticket", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> downloadTicket(Authentication auth, @PathVariable Integer id) {
        BookingDetailResponse detail = bookingWorkflowService.getBookingDetail(auth.getName(), id);
        byte[] pdf = ticketPdfService.generateTicketPdf(detail);
        String ref = detail.getBooking().getBookingReference() != null
                ? detail.getBooking().getBookingReference()
                : "VGR-" + id;
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"voyager-ticket-" + ref + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<BookingDetailResponse> cancel(
            Authentication auth,
            @PathVariable Integer id,
            @RequestBody(required = false) CancelBookingRequest request) {
        return ResponseEntity.ok(bookingWorkflowService.cancelBooking(auth.getName(), id, request));
    }

    // Legacy endpoints preserved for backward compatibility
    @PostMapping
    public Booking create(@RequestBody Booking booking) {
        return bookingService.create(booking);
    }

    @GetMapping
    public List<Booking> getAll() {
        return bookingService.getAll();
    }

    @GetMapping("/user/{userId}")
    public List<Booking> getByUserId(@PathVariable Integer userId) {
        return bookingService.getByUserId(userId);
    }

    @GetMapping("/{id}")
    public Booking getById(@PathVariable Integer id) {
        return bookingService.getById(id);
    }

    @PutMapping("/{id}")
    public Booking update(@PathVariable Integer id, @RequestBody Booking updatedBooking) {
        return bookingService.update(id, updatedBooking);
    }

    @PatchMapping("/{id}")
    public Booking patch(@PathVariable Integer id, @RequestBody Booking updatedBooking) {
        return bookingService.patch(id, updatedBooking);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Integer id) {
        bookingService.delete(id);
        return "Booking deleted";
    }
}
