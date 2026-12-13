package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.EventNotFoundException;
import com.m3gan.guardian.models.Event;

import java.util.List;

public interface EventService {

    /** All events, newest first. */
    List<Event> list();

    /** Events of one child, newest first. */
    List<Event> listByChild(Integer childId);

    Event get(Integer id) throws EventNotFoundException;

    /**
     * Creates an event. The id is assigned here; if the event has no time it gets "now".
     * Used by the SOS endpoint and, later, by the simulator (ARRIVED / LEFT).
     */
    Event add(Event event);

    Event markRead(Integer id, boolean read) throws EventNotFoundException;

    /** Deletes all events of a child. Used when the child is deleted. */
    void deleteByChild(Integer childId);
}
