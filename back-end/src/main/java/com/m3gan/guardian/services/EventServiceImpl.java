package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.EventNotFoundException;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.enums.EventType;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class EventServiceImpl implements EventService {

    // Concurrent on purpose: the simulator will add events from another thread.
    private final Map<Integer, Event> events = new ConcurrentHashMap<>();
    private final AtomicInteger nextId = new AtomicInteger(1);

    private static final Comparator<Event> NEWEST_FIRST =
            Comparator.comparing(Event::getTime).thenComparing(Event::getId).reversed();

    public EventServiceImpl() {
        // sample data: child ids 1 and 2 are the sample children (Leo, Mia)
        Instant now = Instant.now();
        addSample(1, EventType.LEFT, "Home", now.minus(50, ChronoUnit.MINUTES), true);
        addSample(1, EventType.ARRIVED, "School", now.minus(30, ChronoUnit.MINUTES), false);
        addSample(2, EventType.ARRIVED, "Home", now.minus(20, ChronoUnit.MINUTES), false);
        addSample(2, EventType.ALERT, null, now.minus(5, ChronoUnit.MINUTES), true);
    }

    @Override
    public List<Event> list() {
        return events.values().stream()
                .sorted(NEWEST_FIRST)
                .toList();
    }

    @Override
    public List<Event> listByChild(Integer childId) {
        return events.values().stream()
                .filter(event -> event.getChildId().equals(childId))
                .sorted(NEWEST_FIRST)
                .toList();
    }

    @Override
    public Event get(Integer id) throws EventNotFoundException {
        return Optional.ofNullable(events.get(id)).orElseThrow(EventNotFoundException::new);
    }

    @Override
    public Event add(Event event) {
        event.setId(nextId.getAndIncrement());
        if (event.getTime() == null) {
            event.setTime(Instant.now());
        }
        events.put(event.getId(), event);
        return event;
    }

    @Override
    public Event markRead(Integer id, boolean read) throws EventNotFoundException {
        Event event = get(id);
        event.setRead(read);
        return event;
    }

    @Override
    public void deleteByChild(Integer childId) {
        events.values().removeIf(event -> event.getChildId().equals(childId));
    }

    private void addSample(Integer childId, EventType type, String zone, Instant time, boolean read) {
        Event event = new Event();
        event.setChildId(childId);
        event.setType(type);
        event.setZone(zone);
        event.setTime(time);
        event.setRead(read);

        add(event);
    }
}
