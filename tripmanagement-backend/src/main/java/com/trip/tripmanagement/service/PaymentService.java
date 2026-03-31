package com.trip.tripmanagement.service;

import com.trip.tripmanagement.entity.Payment;
import com.trip.tripmanagement.entity.Trip;
import com.trip.tripmanagement.repository.PaymentRepository;
import com.trip.tripmanagement.repository.TripRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final TripRepository tripRepository;

    public PaymentService(PaymentRepository paymentRepository, TripRepository tripRepository) {
        this.paymentRepository = paymentRepository;
        this.tripRepository = tripRepository;
    }

    // CREATE
    public Payment create(Payment payment) {
        if (payment.getTrip() == null || payment.getTrip().getTripId() == null) {
            throw new RuntimeException("Validation Error: Trip reference or ID is missing from the payment request.");
        }

        // Fetch managed Trip from DB
        Trip trip = tripRepository.findById(payment.getTrip().getTripId())
                .orElseThrow(() -> new RuntimeException("Adventure Error: Trip (ID: " + payment.getTrip().getTripId() + ") not found for this payment."));
        
        payment.setTrip(trip);
        return paymentRepository.save(payment);
    }

    // GET ALL
    public List<Payment> getAll() {
        return paymentRepository.findAll();
    }

    // GET BY ID
    public Payment getById(Integer id) {
        return paymentRepository.findById(id).orElse(null);
    }

    // UPDATE (PUT)
    public Payment update(Integer id, Payment updatedPayment) {

        Optional<Payment> optional = paymentRepository.findById(id);

        if (optional.isPresent()) {

            Payment payment = optional.get();

            payment.setTrip(updatedPayment.getTrip());
            payment.setPaymentMethod(updatedPayment.getPaymentMethod());
            payment.setPaymentStatus(updatedPayment.getPaymentStatus());
            payment.setPaymentDate(updatedPayment.getPaymentDate());
            payment.setAmount(updatedPayment.getAmount());
            payment.setRefund(updatedPayment.getRefund());

            return paymentRepository.save(payment);
        }

        return null;
    }

    // PATCH (PARTIAL UPDATE)
    public Payment patch(Integer id, Payment updatedPayment) {

        Optional<Payment> optional = paymentRepository.findById(id);

        if (optional.isPresent()) {

            Payment payment = optional.get();

            if (updatedPayment.getTrip() != null)
                payment.setTrip(updatedPayment.getTrip());

            if (updatedPayment.getPaymentMethod() != null)
                payment.setPaymentMethod(updatedPayment.getPaymentMethod());

            if (updatedPayment.getPaymentStatus() != null)
                payment.setPaymentStatus(updatedPayment.getPaymentStatus());

            if (updatedPayment.getPaymentDate() != null)
                payment.setPaymentDate(updatedPayment.getPaymentDate());

            if (updatedPayment.getAmount() != null)
                payment.setAmount(updatedPayment.getAmount());

            if (updatedPayment.getRefund() != null)
                payment.setRefund(updatedPayment.getRefund());

            return paymentRepository.save(payment);
        }

        return null;
    }

    // DELETE
    public void delete(Integer id) {
        paymentRepository.deleteById(id);
    }
}