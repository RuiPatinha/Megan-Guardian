package com.m3gan.guardian.services;

import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.Trip;
import com.m3gan.guardian.models.Zone;
import com.m3gan.guardian.repositories.ChildRepository;
import com.m3gan.guardian.repositories.RouteRepository;
import com.m3gan.guardian.repositories.TripRepository;
import com.m3gan.guardian.repositories.ZoneRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

@Service
public class TripServiceImpl implements TripService {

    // A route only applies when the child leaves close to its scheduled time
    private static final long MAX_MINUTES_FROM_SCHEDULE = 60;

    private final ChildService childService;
    private final RouteRepository routeRepository;
    private final ZoneRepository zoneRepository;

    private final TripRepository tripRepository;
    private final ChildRepository childRepository;

    public TripServiceImpl(ChildService childService, RouteRepository routeRepository, ZoneRepository zoneRepository,
                           TripRepository tripRepository, ChildRepository childRepository) {
        this.childService = childService;
        this.routeRepository = routeRepository;
        this.zoneRepository = zoneRepository;
        this.tripRepository = tripRepository;
        this.childRepository = childRepository;
    }

    @Override
    @Transactional
    public void start(Integer childId, String fromZone) {
        if (tripRepository.findActive(childId).isPresent()) {
            return;
        }

        Trip trip = new Trip();
        trip.setChildId(childId);
        trip.setFromZone(fromZone);
        trip.setLeftAt(Instant.now());

        applyRoute(trip);

        tripRepository.save(trip);
    }

    @Override
    @Transactional
    public boolean finish(Integer childId, String toZone) {
        Trip trip = tripRepository.findActive(childId).orElse(null);

        if (trip == null) {
            return false;
        }

        trip.setToZone(toZone);
        trip.setArrivedAt(Instant.now());

        if (toZone.equals(trip.getPlannedTo())) {
            trip.setResult(resultOf(trip));
        }

        childRepository.findForUpdate(childId)
                .filter(child -> child.getStatus() == ChildStatus.LATE)
                .ifPresent(child -> child.setStatus(ChildStatus.SAFE));

        return "late".equals(trip.getResult());
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Trip> getActive(Integer childId) throws ChildNotFoundException {
        childService.get(childId);
        return tripRepository.findActive(childId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Trip> list(Integer childId) throws ChildNotFoundException {
        childService.get(childId);
        return tripRepository.findByChildIdAndArrivedAtIsNotNullOrderByArrivedAtDesc(childId);
    }

    // Called by Spring every 5 seconds
    @Override
    @Scheduled(fixedRate = 5000)
    @Transactional
    public void checkLateTrips() {
        for (Integer childId : tripRepository.findChildrenWithActiveTrip()) {
            // The trip is read after the lock, because the child may have just arrived
            childRepository.findForUpdate(childId)
                    // Only a SAFE child becomes LATE, an ALERT is never hidden
                    .filter(child -> child.getStatus() == ChildStatus.SAFE)
                    .filter(child -> tripRepository.findActive(childId).filter(this::isLate).isPresent())
                    .ifPresent(child -> child.setStatus(ChildStatus.LATE));
        }
    }

    private boolean isLate(Trip trip) {
        return trip.getExpectedMinutes() != null && secondsSince(trip, Instant.now()) > limitSeconds(trip);
    }

    private void applyRoute(Trip trip) {
        LocalDateTime now = LocalDateTime.now();

        routeRepository.findByChildIdOrderById(trip.getChildId()).stream()
                .filter(route -> trip.getFromZone().equals(zoneName(route.getFromZoneId())))
                .filter(route -> minutesFromSchedule(route, now) <= MAX_MINUTES_FROM_SCHEDULE)
                .min(Comparator.comparingLong(route -> minutesFromSchedule(route, now)))
                .ifPresent(route -> {
                    trip.setPlannedTo(zoneName(route.getToZoneId()));
                    trip.setExpectedMinutes(route.getExpectedMinutes());
                    trip.setLateAfter(route.getLateAfter());
                });
    }

    // Minutes between now and the closest scheduled departure, Long.MAX_VALUE if none.
    // Yesterday and tomorrow count too, for departures around midnight.
    private long minutesFromSchedule(Route route, LocalDateTime now) {
        LocalDate today = now.toLocalDate();

        return Stream.of(today.minusDays(1), today, today.plusDays(1))
                .flatMap(date -> departuresOn(route, date))
                .mapToLong(departure -> Math.abs(Duration.between(departure, now).toMinutes()))
                .min()
                .orElse(Long.MAX_VALUE);
    }

    private Stream<LocalDateTime> departuresOn(Route route, LocalDate date) {
        String day = date.getDayOfWeek().name().substring(0, 3);

        return route.getSchedule().stream()
                .filter(entry -> entry.getDays().contains(day))
                .map(entry -> date.atTime(LocalTime.parse(entry.getTime())));
    }

    private String zoneName(Integer zoneId) {
        return zoneRepository.findById(zoneId).map(Zone::getName).orElse(null);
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
}
