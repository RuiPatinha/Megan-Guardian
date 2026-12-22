package com.m3gan.guardian.repositories;

import com.m3gan.guardian.enums.EventType;
import com.m3gan.guardian.models.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Integer> {

    @Query("select e from Event e where e.childId in (select c.id from Child c where c.familyId = :familyId) order by e.time desc, e.id desc")
    List<Event> findByFamily(Integer familyId);

    List<Event> findByChildIdOrderByTimeDescIdDesc(Integer childId);

    List<Event> findByChildIdAndTypeAndReadFalse(Integer childId, EventType type);
}
