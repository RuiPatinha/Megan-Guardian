package com.m3gan.guardian.services;

import com.m3gan.guardian.enums.EventType;
import com.m3gan.guardian.models.Event;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EventPagesTest extends ServiceTestBase {

    @Test
    void thePagesHaveEveryEventOnce() {
        for (int i = 0; i < 5; i++) {
            eventController.sos(MIA);
        }
        List<Integer> all = ids(events(MIA));
        assertEquals(7, all.size());

        List<Integer> first = ids(eventService.listByChild(MIA, Integer.MAX_VALUE, 3));
        // Something new does not move the next page
        eventController.sos(MIA);
        List<Integer> second = ids(eventService.listByChild(MIA, first.get(2), 3));
        List<Integer> third = ids(eventService.listByChild(MIA, second.get(2), 3));

        assertEquals(all.subList(0, 3), first);
        assertEquals(all.subList(3, 6), second);
        assertEquals(all.subList(6, 7), third);
    }

    @Test
    void anOldUnreadSosStillNeedsAttention() throws Exception {
        Integer sos = eventController.sos(MIA).getBody().getId();
        for (int i = 0; i < 60; i++) {
            Event left = new Event();
            left.setChildId(MIA);
            left.setType(EventType.LEFT);
            eventService.add(left);
        }

        assertFalse(ids(eventService.listByChild(MIA, Integer.MAX_VALUE, 50)).contains(sos));
        assertEquals(List.of(sos), ids(eventService.listAttention(DEMO_FAMILY)));

        eventService.markRead(sos, true);
        assertEquals(List.of(), eventService.listAttention(DEMO_FAMILY));
    }

    @Test
    void onlyALateArrivalIsMarkedLate() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY);
        moveToStreet();
        activeTripStarted(Duration.ofMinutes(16));
        moveToSchool();

        assertEquals(EventType.ARRIVED, events(MIA).get(0).getType());
        assertTrue(events(MIA).get(0).isLate());
        assertFalse(events(MIA).get(1).isLate());
        assertEquals(List.of(events(MIA).get(0).getId()), ids(eventService.listAttention(DEMO_FAMILY)));

        moveToHome();
        assertFalse(events(MIA).get(0).isLate());
    }

    @Test
    void aSecondSosHasANewTime() throws Exception {
        eventController.sos(MIA);
        var first = childService.get(MIA).getLastSosAt();
        Thread.sleep(5);
        eventController.sos(MIA);

        assertNotEquals(first, childService.get(MIA).getLastSosAt());
    }

    private List<Integer> ids(List<Event> events) {
        return events.stream().map(Event::getId).toList();
    }
}
