package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.EventNotFoundException;
import com.m3gan.guardian.models.Event;

import java.util.List;

public interface EventService {

    /** Events of a family with an id lower than "before", newest first. */
    List<Event> list(Integer familyId, Integer before, int limit);

    /** Events of one child with an id lower than "before", newest first. */
    List<Event> listByChild(Integer childId, Integer before, int limit);

    /** Unread SOS and late arrivals of a family, newest first. They count even when they are old. */
    List<Event> listAttention(Integer familyId);

    Event get(Integer id) throws EventNotFoundException;

    /**
     * Creates an event. The id is assigned here; if the event has no time it gets "now".
     * Used by the SOS endpoint and, later, by the simulator (ARRIVED / LEFT).
     */
    Event add(Event event);

    Event markRead(Integer id, boolean read) throws EventNotFoundException;
}
