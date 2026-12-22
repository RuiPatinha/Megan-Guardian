package com.m3gan.guardian.services;

import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.enums.EventType;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.repositories.ChildRepository;
import com.m3gan.guardian.repositories.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SosServiceImpl implements SosService {

    private final ChildRepository childRepository;
    private final EventRepository eventRepository;
    private final EventService eventService;

    public SosServiceImpl(ChildRepository childRepository, EventRepository eventRepository, EventService eventService) {
        this.childRepository = childRepository;
        this.eventRepository = eventRepository;
        this.eventService = eventService;
    }

    @Override
    @Transactional
    public Event report(Integer childId) throws ChildNotFoundException {
        Child child = childRepository.findForUpdate(childId).orElseThrow(ChildNotFoundException::new);
        child.setStatus(ChildStatus.ALERT);

        Event event = new Event();
        event.setChildId(childId);
        event.setType(EventType.ALERT);
        Event saved = eventService.add(event);
        child.setLastSosAt(saved.getTime());
        return saved;
    }

    @Override
    @Transactional
    public void resolve(Integer childId) throws ChildNotFoundException {
        Child child = childRepository.findForUpdate(childId).orElseThrow(ChildNotFoundException::new);

        eventRepository.findByChildIdAndTypeAndReadFalse(childId, EventType.ALERT)
                .forEach(event -> event.setRead(true));

        if (child.getStatus() == ChildStatus.ALERT) {
            child.setStatus(ChildStatus.SAFE);
        }
    }
}
