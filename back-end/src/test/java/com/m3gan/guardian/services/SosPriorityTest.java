package com.m3gan.guardian.services;

import com.m3gan.guardian.dtos.EventDto;
import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.enums.EventType;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SosPriorityTest extends ServiceTestBase {

    @Test
    void sosSetsAlertAndCreatesAnEvent() throws Exception {
        assertEquals(HttpStatus.CREATED, eventController.sos(MIA).getStatusCode());

        assertEquals(ChildStatus.ALERT, status());
        assertEquals(List.of("ALERT null"), newEvents());
    }

    @Test
    void aLateTripDoesNotHideAnSos() throws Exception {
        startLateTrip();
        eventController.sos(MIA);

        tripService.checkLateTrips();

        assertEquals(ChildStatus.ALERT, status());
    }

    @Test
    void anSosReplacesLate() throws Exception {
        startLateTrip();
        tripService.checkLateTrips();
        assertEquals(ChildStatus.LATE, status());

        eventController.sos(MIA);

        assertEquals(ChildStatus.ALERT, status());
    }

    @Test
    void arrivingDoesNotClearAnSos() throws Exception {
        startLateTrip();
        eventController.sos(MIA);

        moveToSchool();

        assertEquals(ChildStatus.ALERT, status());
    }

    @Test
    void readingAnSosDoesNotResolveIt() throws Exception {
        EventDto sos = eventController.sos(MIA).getBody();

        eventService.markRead(sos.getId(), true);

        assertEquals(ChildStatus.ALERT, status());
    }

    @Test
    void resolvingAnSosMakesTheChildSafeAndMarksItRead() throws Exception {
        eventController.sos(MIA);

        assertEquals(HttpStatus.NO_CONTENT, eventController.resolveSos(MIA).getStatusCode());

        assertEquals(ChildStatus.SAFE, status());
        assertTrue(eventService.listByChild(MIA).stream()
                .filter(event -> event.getType() == EventType.ALERT)
                .allMatch(event -> event.isRead()));
    }

    @Test
    void afterResolvingAnSosALateTripIsLateAgain() throws Exception {
        startLateTrip();
        eventController.sos(MIA);
        eventController.resolveSos(MIA);

        tripService.checkLateTrips();

        assertEquals(ChildStatus.LATE, status());
    }

    private void startLateTrip() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY);
        moveToStreet();
        activeTripStarted(Duration.ofMinutes(16));
    }
}
