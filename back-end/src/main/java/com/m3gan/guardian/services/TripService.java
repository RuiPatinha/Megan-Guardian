package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Trip;

import java.util.List;
import java.util.Optional;

public interface TripService {

    void start(Integer childId, String fromZone);

    /** Returns true if the planned trip ended late. */
    boolean finish(Integer childId, String toZone);

    Optional<Trip> getActive(Integer childId) throws ChildNotFoundException;

    List<Trip> list(Integer childId) throws ChildNotFoundException;

    /** Marks the children as LATE when their trip takes too long. */
    void checkLateTrips();
}
