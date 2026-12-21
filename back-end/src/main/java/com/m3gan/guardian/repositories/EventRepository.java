package com.m3gan.guardian.repositories;

import com.m3gan.guardian.enums.EventType;
import com.m3gan.guardian.models.Event;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Integer> {

    List<Event> findAllByOrderByTimeDescIdDesc();

    List<Event> findByChildIdOrderByTimeDescIdDesc(Integer childId);

    List<Event> findByChildIdAndTypeAndReadFalse(Integer childId, EventType type);
}
