package soa.service;

import java.time.LocalDate;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import soa.entity.Booking;
import soa.repository.BookingRepository;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;

    public BookingService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    public Booking createBooking(Booking booking) {

        LocalDate checkIn = booking.getCheckInDate();
        LocalDate checkOut = booking.getCheckOutDate();

        
        validateDates(checkIn, checkOut);

        boolean alreadyBooked =
            bookingRepository
                .existsByRoomIdAndStatusAndCheckInDateLessThanAndCheckOutDateGreaterThan(
                    booking.getRoomId(),
                    "CONFIRMED",
                    checkOut,
                    checkIn
                );

        if (alreadyBooked) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Room is already booked for these dates"
            );
        }

        booking.setStatus("CONFIRMED");
        return bookingRepository.save(booking);
    }

    public Booking getBooking(Long bookingId) {
        return bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Booking not found"
            ));
    }

    public void cancelBooking(Long bookingId) {
        Booking booking = getBooking(bookingId);
        booking.setStatus("CANCELLED");
        bookingRepository.save(booking);
    }

    public boolean isRoomAvailable(
            Long roomId,
            LocalDate checkInDate,
            LocalDate checkOutDate) {

        validateDates(checkInDate, checkOutDate);

        boolean alreadyBooked =
            bookingRepository
                .existsByRoomIdAndStatusAndCheckInDateLessThanAndCheckOutDateGreaterThan(
                    roomId,
                    "CONFIRMED",
                    checkOutDate,
                    checkInDate
                );

        return !alreadyBooked;
    }
    public java.util.List<Booking> getBookingsByUser(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public java.util.List<Booking> getBookingsByUserAndStatus(
            Long userId, String status) {

        if (!status.equalsIgnoreCase("CONFIRMED")
                && !status.equalsIgnoreCase("CANCELLED")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid booking status"
            );
        }

        return bookingRepository.findByUserIdAndStatus(
            userId, status.toUpperCase()
        );
    }
    private void validateDates(
            LocalDate checkIn,
            LocalDate checkOut) {

        if (checkIn == null || checkOut == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Check-in and check-out dates are required"
            );
        }

        if (!checkIn.isBefore(checkOut)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Check-in date must be before check-out date"
            );
        }
    }
}
