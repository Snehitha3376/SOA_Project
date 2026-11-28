package soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import soa.entity.Room;

public interface RoomRepository extends JpaRepository<Room, Long> {

}