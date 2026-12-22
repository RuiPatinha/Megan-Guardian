package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.EventNotFoundException;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.repositories.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;

    public EventServiceImpl(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Event> list(Integer familyId) {
        return eventRepository.findByFamily(familyId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Event> listByChild(Integer childId) {
        return eventRepository.findByChildIdOrderByTimeDescIdDesc(childId);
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
