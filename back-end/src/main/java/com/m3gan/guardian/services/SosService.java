package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Event;

public interface SosService {

    /** Puts the child in ALERT and creates the event. */
    Event report(Integer childId) throws ChildNotFoundException;

    /** Marks the child's alerts as read and ends the ALERT. */
    void resolve(Integer childId) throws ChildNotFoundException;
}
