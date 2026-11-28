
package soa.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import soa.entity.Room;
import soa.repository.RoomRepository;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final RestTemplate restTemplate;

    public RoomService(
            RoomRepository roomRepository,
            RestTemplate restTemplate) {

        this.roomRepository = roomRepository;
        this.restTemplate = restTemplate;
    }

    // Create a room
    public Room createRoom(Room room) {
        return roomRepository.save(room);
    }

    // Get all rooms
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    // Get room by ID
    public Room getRoom(Long roomId) {
        return roomRepository.findById(roomId)
            .orElseThrow(() -> new RuntimeException("Room not found"));
    }

    // Check room availability using Booking Service
    public boolean checkRoomAvailability(
            Long roomId,
            LocalDate checkInDate,
            LocalDate checkOutDate) {

        String url =
            "http://booking-service/bookings/room/"
            + roomId
            + "/availability"
            + "?checkInDate="
            + checkInDate
            + "&checkOutDate="
            + checkOutDate;

        return restTemplate.getForObject(url, Boolean.class);
    }
}
