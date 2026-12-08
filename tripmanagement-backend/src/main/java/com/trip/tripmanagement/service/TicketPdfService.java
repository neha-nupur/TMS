package com.trip.tripmanagement.service;

import com.trip.tripmanagement.dto.BookingDtos.BookingDetailResponse;
import com.trip.tripmanagement.entity.*;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
public class TicketPdfService {

    public byte[] generateTicketPdf(BookingDetailResponse detail) {
        Booking b = detail.getBooking();
        List<String> lines = new ArrayList<>();
        lines.add("VOYAGER TRAVEL - OFFICIAL E-TICKET");
        lines.add("====================================================");
        lines.add("Booking Reference : " + safe(b.getBookingReference(), "VGR-" + b.getBookingId()));
        lines.add("Booking Status    : " + safe(b.getBookingStatus(), "PENDING"));
        lines.add("Payment Status    : " + safe(b.getPaymentStatus(), "PENDING"));
        lines.add("Booking Date      : " + (b.getBookingDate() != null ? b.getBookingDate().toString() : "-"));
        String dest = b.getTripPlan() != null && b.getTripPlan().getDestination() != null
                ? b.getTripPlan().getDestination().getDestinationName()
                : (b.getTrip() != null ? b.getTrip().getDestination() : "Voyager Trip");
        lines.add("Destination       : " + dest);
        if (b.getTripPlan() != null) {
            lines.add("Journey Dates     : " + b.getTripPlan().getStartDate() + " to " + b.getTripPlan().getEndDate());
        }
        lines.add("Primary Contact   : " + safe(b.getContactName(), "-") + " (" + safe(b.getContactEmail(), "-") + ")");
        lines.add("");
        lines.add("TRAVELERS (" + (detail.getTravelers() != null ? detail.getTravelers().size() : 0) + ")");
        if (detail.getTravelers() != null) {
            for (BookingTraveler t : detail.getTravelers()) {
                lines.add(" - " + t.getFullName() + " | " + safe(t.getTravelerType(), "ADULT")
                        + (t.getAge() != null ? " | Age " + t.getAge() : ""));
            }
        }
        lines.add("");
        lines.add("SERVICE-WISE ITINERARY & STATUS");
        String hSt = detail.getServiceStatuses() != null ? detail.getServiceStatuses().getOrDefault("hotel", "-") : "-";
        for (TripPlanHotel h : detail.getHotels()) {
            lines.add(" - Hotel [" + hSt + "]: " + h.getHotel().getHotelName() + " (" + h.getRoomType() + ") INR " + h.getTotalPriceSnapshot());
        }
        String dSt = detail.getServiceStatuses() != null ? detail.getServiceStatuses().getOrDefault("dining", "-") : "-";
        for (TripPlanDining d : detail.getDining()) {
            lines.add(" - Dining [" + dSt + "]: " + d.getFood().getRestaurantName() + " INR " + d.getTotalPriceSnapshot());
        }
        String aSt = detail.getServiceStatuses() != null ? detail.getServiceStatuses().getOrDefault("activities", "-") : "-";
        for (TripPlanActivity a : detail.getActivities()) {
            lines.add(" - Activity [" + aSt + "]: " + a.getActivity().getActivityName() + " INR " + a.getTotalPriceSnapshot());
        }
        String tSt = detail.getServiceStatuses() != null ? detail.getServiceStatuses().getOrDefault("transport", "-") : "-";
        for (TripPlanTransport t : detail.getTransports()) {
            lines.add(" - Transport [" + tSt + "]: " + t.getTransport().getProviderName() + " INR " + t.getTotalPriceSnapshot());
        }
        lines.add("");
        lines.add("PAYMENT SUMMARY");
        lines.add(" Total Amount     : INR " + (b.getTotalAmount() != null ? b.getTotalAmount() : "0.00"));
        lines.add(" Support          : support@voyager.travel");
        lines.add("====================================================");

        return buildSimplePdf(lines);
    }

    private byte[] buildSimplePdf(List<String> lines) {
        StringBuilder content = new StringBuilder();
        content.append("BT\n/F1 11 Tf\n50 760 Td\n16 TL\n");
        for (String line : lines) {
            String escaped = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
                    .replaceAll("[^\\x20-\\x7E]", " ");
            content.append("(").append(escaped).append(") Tj\nT*\n");
        }
        content.append("ET\n");
        byte[] streamBytes = content.toString().getBytes(StandardCharsets.US_ASCII);

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        List<Integer> offsets = new ArrayList<>();
        writeAscii(baos, "%PDF-1.4\n");

        offsets.add(baos.size());
        writeAscii(baos, "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n");

        offsets.add(baos.size());
        writeAscii(baos, "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n");

        offsets.add(baos.size());
        writeAscii(baos, "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n");

        offsets.add(baos.size());
        writeAscii(baos, "4 0 obj << /Length " + streamBytes.length + " >> stream\n");
        baos.writeBytes(streamBytes);
        writeAscii(baos, "endstream endobj\n");

        offsets.add(baos.size());
        writeAscii(baos, "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj\n");

        int xrefPos = baos.size();
        writeAscii(baos, "xref\n0 " + (offsets.size() + 1) + "\n0000000000 65535 f \n");
        for (Integer off : offsets) {
            writeAscii(baos, String.format("%010d 00000 n \n", off));
        }
        writeAscii(baos, "trailer << /Size " + (offsets.size() + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF");
        return baos.toByteArray();
    }

    private static void writeAscii(ByteArrayOutputStream out, String s) {
        out.writeBytes(s.getBytes(StandardCharsets.US_ASCII));
    }

    private static String safe(String val, String fallback) {
        return (val != null && !val.isBlank()) ? val : fallback;
    }
}
