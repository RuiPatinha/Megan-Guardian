package com.m3gan.guardian.services;

import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.models.Trip;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class TripTest extends ServiceTestBase {

    @Test
    void movingInsideAZoneStartsNoTrip() throws Exception {
        locationService.move(MIA, 38.7140, -9.1334);

        assertTrue(tripService.getActive(MIA).isEmpty());
    }

    @Test
    void leavingAZoneStartsATripWithThePlannedRoute() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY);

        moveToStreet();

        Trip trip = activeTrip();
        assertEquals("Home", trip.getFromZone());
        assertEquals("School", trip.getPlannedTo());
        assertEquals(10, trip.getExpectedMinutes());
        assertEquals(5, trip.getLateAfter());
    }

    @Test
    void aTripWithoutARouteHasNoPlanAndIsNeverLate() throws Exception {
        moveToStreet();
        activeTripStarted(Duration.ofHours(5));
        tripService.checkLateTrips();

        assertNull(activeTrip().getPlannedTo());
        assertEquals(ChildStatus.SAFE, status());
    }

    @Test
    void routesFromAnotherZoneOrAnotherDayAreIgnored() throws Exception {
        String anotherDay = LocalDate.now().plusDays(3).getDayOfWeek().name().substring(0, 3);
        addRoute(SCHOOL, HOME, 10, 5, EVERY_DAY);
        addRoute(HOME, SCHOOL, 10, 5, List.of(anotherDay));

        moveToStreet();

        assertNull(activeTrip().getPlannedTo());
    }

    @Test
    void aRouteScheduledHoursAwayIsIgnoredAndGivesNoFalseLate() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY, LocalTime.now().plusHours(3));
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY, LocalTime.now().minusHours(3));

        moveToStreet();
        activeTripStarted(Duration.ofMinutes(30));
        tripService.checkLateTrips();

        assertNull(activeTrip().getPlannedTo());
        assertEquals(ChildStatus.SAFE, status());
    }

    @Test
    void leavingALittleEarlyStillMatchesTheRoute() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY, LocalTime.now().plusMinutes(45));

        moveToStreet();

        assertEquals("School", activeTrip().getPlannedTo());
    }

    @Test
    void leavingALittleLateStillMatchesTheRoute() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY, LocalTime.now().minusMinutes(45));

        moveToStreet();

        assertEquals("School", activeTrip().getPlannedTo());
    }

    @Test
    void lateOnlyAfterExpectedTimePlusTolerance() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY);
        moveToStreet();

        activeTripStarted(Duration.ofMinutes(14));
        tripService.checkLateTrips();
        assertEquals(ChildStatus.SAFE, status());

        activeTripStarted(Duration.ofMinutes(16));
        tripService.checkLateTrips();
        assertEquals(ChildStatus.LATE, status());
    }

    @Test
    void arrivingLateFinishesTheTripAndTheChildIsSafeAgain() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY);
        moveToStreet();
        activeTripStarted(Duration.ofMinutes(16));
        tripService.checkLateTrips();

        moveToSchool();

        assertTrue(tripService.getActive(MIA).isEmpty());
        assertEquals(ChildStatus.SAFE, status());
        assertEquals("School", finishedTrip().getToZone());
        assertEquals("late", finishedTrip().getResult());
    }

    @Test
    void arrivingBeforeTheExpectedTimeIsEarly() throws Exception {
        assertEquals("early", resultAfter(Duration.ofMinutes(5)));
    }

    @Test
    void arrivingWithinTheToleranceIsOnTime() throws Exception {
        assertEquals("on time", resultAfter(Duration.ofMinutes(12)));
    }

    @Test
    void arrivingSomewhereElseHasNoResult() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY);
        moveToStreet();
        moveToGrandma();

        assertEquals("Grandma's house", finishedTrip().getToZone());
        assertNull(finishedTrip().getResult());
    }

    private String resultAfter(Duration duration) throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY);
        moveToStreet();
        activeTripStarted(duration);
        moveToSchool();
        return finishedTrip().getResult();
    }

    private Trip finishedTrip() throws Exception {
        List<Trip> trips = tripService.list(MIA);
        assertEquals(1, trips.size());
        return trips.get(0);
    }
}
