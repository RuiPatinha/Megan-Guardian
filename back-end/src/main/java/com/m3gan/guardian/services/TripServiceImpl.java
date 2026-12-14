package com.m3gan.guardian.services;

import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.Trip;
import com.m3gan.guardian.models.Zone;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.LocalTime;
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
    private final RouteService routeService;
    private final ZoneService zoneService;

    private final Map<Integer, Trip> activeTrips = new ConcurrentHashMap<>();
    private final List<Trip> finishedTrips = new CopyOnWriteArrayList<>();
    private final AtomicInteger nextId = new AtomicInteger(1);

    public TripServiceImpl(ChildService childService, RouteService routeService,ZoneService zoneService) {
        this.childService = childService;
        this.routeService = routeService;
        this.zoneService = zoneService;
    }

    @Override
    public void start(Integer childId, String fromZone) {
        Trip trip = new Trip();
        trip.setId(nextId.getAndIncrement());
        trip.setChildId(childId);
        trip.setFromZone(fromZone);
        trip.setLeftAt(Instant.now());

        applyRoute(trip);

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

        if (toZone.equals(trip.getPlannedTo())) {
            trip.setResult(resultOf(trip));
        }
        finishedTrips.add(trip);
        changeStatus(childId, ChildStatus.LATE, ChildStatus.SAFE);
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

    // Called by Spring every 5 seconds
    @Scheduled(fixedRate = 5000)
    public void checkLateTrips() {
        activeTrips.forEach((childId, trip) -> {
            if (trip.getExpectedMinutes() != null && secondsSince(trip, Instant.now()) > limitSeconds(trip)) {
                // Only a SAFE child becomes LATE, an ALERT is never hidden
                changeStatus(childId, ChildStatus.SAFE, ChildStatus.LATE);
            }
        });
    }

    private void applyRoute(Trip trip) {
        LocalDateTime now = LocalDateTime.now();

        routeService.list().stream()
                .filter(route -> route.getChildId().equals(trip.getChildId()))
                .filter(route -> trip.getFromZone().equals(zoneName(route.getFromZoneId())))
                .filter(route -> minutesFromSchedule(route, now) != Long.MAX_VALUE)
                .min(Comparator.comparingLong(route -> minutesFromSchedule(route, now)))
                .ifPresent(route -> {
                    trip.setPlannedTo(zoneName(route.getToZoneId()));
                    trip.setExpectedMinutes(route.getExpectedMinutes());
                    trip.setLateAfter(route.getLateAfter());
                });
    }

    // Minutes between now and the closest time scheduled for today, Long.MAX_VALUE if none
    private long minutesFromSchedule(Route route, LocalDateTime now) {
        String today = now.getDayOfWeek().name().substring(0, 3);

        return route.getSchedule().stream()
                .filter(entry -> entry.getDays().contains(today))
                .mapToLong(entry -> Math.abs(Duration.between(LocalTime.parse(entry.getTime()), now.toLocalTime()).toMinutes()))
                .min()
                .orElse(Long.MAX_VALUE);
    }

    private String zoneName(Integer zoneId) {
        return zoneService.list().stream()
                .filter(zone -> zone.getId().equals(zoneId))
                .map(Zone::getName)
                .findFirst()
                .orElse(null);
    }

    private long secondsSince(Trip trip, Instant end) {
        return Duration.between(trip.getLeftAt(), end).toSeconds();
    }

    private long limitSeconds(Trip trip) {
        return (trip.getExpectedMinutes() + trip.getLateAfter()) * 60L;
    }

    private String resultOf(Trip trip) {
        long seconds = secondsSince(trip, trip.getArrivedAt());

        if (seconds > limitSeconds(trip)) {
            return "late";
        }
        return seconds < trip.getExpectedMinutes() * 60L ? "early" : "on time";
    }

    private void changeStatus(Integer childId, ChildStatus from, ChildStatus to) {
        try {
            Child child = childService.get(childId);
            if (child.getStatus() == from) {
                child.setStatus(to);
            }
        } catch (ChildNotFoundException e) {
            // The child may no longer exist
        }
    }
}