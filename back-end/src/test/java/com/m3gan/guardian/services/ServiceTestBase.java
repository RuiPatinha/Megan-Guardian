package com.m3gan.guardian.services;

import com.m3gan.guardian.controllers.EventController;
import com.m3gan.guardian.converters.EventToEventDto;
import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.ScheduleEntry;
import com.m3gan.guardian.models.Trip;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;

/**
 * Real services with the sample data, recreated for every test.
 * Scheduling is not enabled here, so nothing changes in the background:
 * the tests call checkLateTrips() themselves.
 */
@SpringJUnitConfig({
        ChildServiceImpl.class, ZoneServiceImpl.class, EventServiceImpl.class,
        RouteServiceImpl.class, TripServiceImpl.class, LocationServiceImpl.class,
        EventController.class, EventToEventDto.class
})
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_EACH_TEST_METHOD)
abstract class ServiceTestBase {

    // Mia starts at Home and has no sample routes
    static final int MIA = 2;

    static final int HOME = 1;
    static final int SCHOOL = 2;

    static final List<String> EVERY_DAY = List.of("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN");

    @Autowired ChildService childService;
    @Autowired ZoneService zoneService;
    @Autowired EventService eventService;
    @Autowired RouteService routeService;
    @Autowired TripServiceImpl tripService;
    @Autowired LocationService locationService;
    @Autowired EventController eventController;

    private int lastSampleEventId;

    @BeforeEach
    void rememberSampleEvents() {
        lastSampleEventId = eventService.list().stream().mapToInt(Event::getId).max().orElse(0);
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
        activeTrip().setLeftAt(Instant.now().minus(ago));
    }

    ChildStatus status() throws Exception {
        return childService.get(MIA).getStatus();
    }

    // Only what happened in the test, oldest first, for example "LEFT Home"
    List<String> newEvents() {
        return eventService.listByChild(MIA).stream()
                .filter(event -> event.getId() > lastSampleEventId)
                .sorted(Comparator.comparing(Event::getId))
                .map(event -> event.getType() + " " + event.getZone())
                .toList();
    }
}
