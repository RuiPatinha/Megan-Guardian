package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.EventNotFoundException;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.repositories.EventRepository;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class EventServiceImpl implements EventService {

    private static final int MAX_ATTENTION = 100;

    private final EventRepository eventRepository;

    public EventServiceImpl(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Event> list(Integer familyId, Integer before, int limit) {
        return eventRepository.findByFamily(familyId, before, Limit.of(limit));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Event> listByChild(Integer childId, Integer before, int limit) {
        return eventRepository.findByChildIdAndIdLessThanOrderByIdDesc(childId, before, Limit.of(limit));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Event> listAttention(Integer familyId) {
        return eventRepository.findAttention(familyId, Limit.of(MAX_ATTENTION));
    }

    @Override
    @Transactional(readOnly = true)
    public Event get(Integer id) throws EventNotFoundException {
        return eventRepository.findById(id).orElseThrow(EventNotFoundException::new);
    }

    @Override
    @Transactional
    public Event add(Event event) {
        if (event.getTime() == null) {
            event.setTime(Instant.now());
        }
        return eventRepository.save(event);
    }

    @Override
    @Transactional
    public Event markRead(Integer id, boolean read) throws EventNotFoundException {
        Event event = get(id);
        event.setRead(read);
        return event;
    }
}
