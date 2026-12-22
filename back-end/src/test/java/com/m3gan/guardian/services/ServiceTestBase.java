package com.m3gan.guardian.services;

import com.m3gan.guardian.TestDatabase;
import com.m3gan.guardian.config.SampleData;
import com.m3gan.guardian.controllers.EventController;
import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.ScheduleEntry;
import com.m3gan.guardian.models.Trip;
import com.m3gan.guardian.repositories.TripRepository;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;

/**
 * The whole application on a real PostgreSQL, with the sample data recreated for every test.
 * Scheduling is off, so nothing changes in the background:
 * the tests call checkLateTrips() themselves.
 */
@SpringBootTest(properties = "guardian.scheduling.enabled=false")
@Import(TestDatabase.class)
abstract class ServiceTestBase {

    // Mia starts at Home and has no sample routes
    static final int MIA = 2;

    // Created by the database migration
    static final int DEMO_FAMILY = 1;

    static final int HOME = 1;
    static final int SCHOOL = 2;

    static final List<String> EVERY_DAY = List.of("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN");

    @Autowired ChildService childService;
    @Autowired ZoneService zoneService;
    @Autowired EventService eventService;
    @Autowired RouteService routeService;
    @Autowired TripService tripService;
    @Autowired LocationService locationService;
    @Autowired EventController eventController;

    @Autowired TripRepository tripRepository;
    @Autowired SampleData sampleData;
    @Autowired JdbcTemplate jdbc;

    private int lastSampleEventId;

    @BeforeEach
    void recreateSampleData() {
        jdbc.execute("TRUNCATE children, zones RESTART IDENTITY CASCADE");
        jdbc.execute("DELETE FROM families WHERE NOT demo");
        sampleData.run(null);
        lastSampleEventId = eventService.list(DEMO_FAMILY, Integer.MAX_VALUE, 100).stream().mapToInt(Event::getId).max().orElse(0);
    }

    void moveToHome() throws Exception {
        locationService.move(MIA, 38.7139, -9.1334);
    }

    void moveToSchool() throws Exception {
        locationService.move(MIA, 38.7223, -9.1393);
    }

    void moveToGrandma() throws Exception {
        locationService.move(MIA, 38.708, -9.145);
    }

    // Outside every zone
    void moveToStreet() throws Exception {
        locationService.move(MIA, 38.7300, -9.1200);
    }

    // Scheduled for the current time, so the tests pass at any hour
    void addRoute(int fromZone, int toZone, int expectedMinutes, int lateAfter, List<String> days) throws Exception {
        addRoute(fromZone, toZone, expectedMinutes, lateAfter, days, LocalTime.now());
    }

    void addRoute(int fromZone, int toZone, int expectedMinutes, int lateAfter, List<String> days,
                  LocalTime time) throws Exception {
        ScheduleEntry entry = new ScheduleEntry();
        entry.setDays(days);
        entry.setTime(time.format(DateTimeFormatter.ofPattern("HH:mm")));

        Route route = new Route();
        route.setChildId(MIA);
        route.setFromZoneId(fromZone);
        route.setToZoneId(toZone);
        route.setExpectedMinutes(expectedMinutes);
        route.setLateAfter(lateAfter);
        route.setSchedule(List.of(entry));
        routeService.add(route);
    }

    Trip activeTrip() throws Exception {
        return tripService.getActive(MIA).orElseThrow();
    }

    // Pretends the active trip started earlier, so the tests do not have to wait
    void activeTripStarted(Duration ago) throws Exception {
        Trip trip = activeTrip();
        trip.setLeftAt(Instant.now().minus(ago));
        tripRepository.save(trip);
    }

    ChildStatus status() throws Exception {
        return childService.get(MIA).getStatus();
    }

    List<Event> events(Integer childId) {
        return eventService.listByChild(childId, Integer.MAX_VALUE, 100);
    }

    // Only what happened in the test, oldest first, for example "LEFT Home"
    List<String> newEvents() {
        return events(MIA).stream()
                .filter(event -> event.getId() > lastSampleEventId)
                .sorted(Comparator.comparing(Event::getId))
                .map(event -> event.getType() + " " + event.getZone())
                .toList();
    }
}
