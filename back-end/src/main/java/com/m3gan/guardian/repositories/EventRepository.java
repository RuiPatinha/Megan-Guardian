package com.m3gan.guardian.repositories;

import com.m3gan.guardian.enums.EventType;
import com.m3gan.guardian.models.Event;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Integer> {

    @Query("""
            select e from Event e
            where e.childId in (select c.id from Child c where c.familyId = :familyId) and e.id < :before
            order by e.id desc""")
    List<Event> findByFamily(Integer familyId, Integer before, Limit limit);

    @Query("""
            select e from Event e
            where e.childId in (select c.id from Child c where c.familyId = :familyId)
              and e.read = false and (e.type = EventType.ALERT or e.late = true)
            order by e.id desc""")
    List<Event> findAttention(Integer familyId, Limit limit);

    List<Event> findByChildIdAndIdLessThanOrderByIdDesc(Integer childId, Integer before, Limit limit);

    List<Event> findByChildIdAndTypeAndReadFalse(Integer childId, EventType type);
}
