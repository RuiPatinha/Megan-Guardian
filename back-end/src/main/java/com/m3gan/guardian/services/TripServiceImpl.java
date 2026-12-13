package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Trip;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class TripServiceImpl implements TripService {

    private final ChildService childService;

    private final Map<Integer, Trip> activeTrips = new ConcurrentHashMap<>();
    private final List<Trip> finishedTrips = new CopyOnWriteArrayList<>();
    private final AtomicInteger nextId = new AtomicInteger(1);

    public TripServiceImpl(ChildService childService) {
        this.childService = childService;
    }

    @Override
    public void start(Integer childId, String fromZone) {
        Trip trip = new Trip();
        trip.setId(nextId.getAndIncrement());
        trip.setChildId(childId);
        trip.setFromZone(fromZone);
        trip.setLeftAt(Instant.now());

        activeTrips.putIfAbsent(childId, trip);
    }

    @Override
    public void finish(Integer childId, String toZone) {
        Trip trip = activeTrips.remove(childId);

        if (trip == null) {
            return;
        }

        trip.setToZone(toZone);
        trip.setArrivedAt(Instant.now());
        finishedTrips.add(trip);
    }

    @Override
    public Optional<Trip> getActive(Integer childId) throws ChildNotFoundException {
        childService.get(childId);
        return Optional.ofNullable(activeTrips.get(childId));
    }

    @Override
    public List<Trip> list(Integer childId) throws ChildNotFoundException {
        childService.get(childId);

        return finishedTrips.stream()
                .filter(trip -> trip.getChildId().equals(childId))
                .sorted(Comparator.comparing(Trip::getArrivedAt).reversed())
                .toList();
    }
}