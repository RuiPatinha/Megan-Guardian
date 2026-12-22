package com.m3gan.guardian.services;

import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.ScheduleEntry;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

// Reads the tables directly, to check what is really stored
class DatabaseTest extends ServiceTestBase {

    @Autowired PlatformTransactionManager transactionManager;
    @Autowired GuardianService guardianService;

    @Test
    void changesToAChildAreStored() throws Exception {
        moveToSchool();
        eventController.sos(MIA);

        assertEquals(38.7223, jdbc.queryForObject("SELECT lat FROM children WHERE id = ?", Double.class, MIA));
        assertEquals("ALERT", jdbc.queryForObject("SELECT status FROM children WHERE id = ?", String.class, MIA));

        eventController.resolveSos(MIA);

        assertEquals("SAFE", jdbc.queryForObject("SELECT status FROM children WHERE id = ?", String.class, MIA));
        assertEquals(0, count("events WHERE child_id = 2 AND type = 'ALERT' AND NOT is_read"));
    }

    @Test
    void assigningAndRemovingAChildFromAZoneIsStored() throws Exception {
        int soccerField = 4;

        zoneService.assignChild(soccerField, MIA);
        zoneService.assignChild(soccerField, MIA);
        assertEquals(1, count("zone_children WHERE zone_id = 4 AND child_id = 2"));

        zoneService.removeChild(soccerField, MIA);
        assertEquals(0, count("zone_children WHERE zone_id = 4 AND child_id = 2"));
    }

    @Test
    void updatingARouteReplacesItsSchedule() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, List.of("MON", "FRI"));
        Integer id = routeService.listByChild(MIA).get(0).getId();
        int entriesBefore = count("route_schedules");

        Route changed = new Route();
        changed.setChildId(MIA);
        changed.setFromZoneId(SCHOOL);
        changed.setToZoneId(HOME);
        changed.setExpectedMinutes(20);
        changed.setSchedule(List.of(entry("18:30", "WED", "TUE"), entry("09:15", "SAT")));
        routeService.update(id, changed);

        Route stored = routeService.listByChild(MIA).get(0);
        assertEquals(id, stored.getId());
        assertEquals(20, stored.getExpectedMinutes());
        assertEquals(List.of("18:30", "09:15"), stored.getSchedule().stream().map(ScheduleEntry::getTime).toList());
        assertEquals(List.of("WED", "TUE"), List.copyOf(stored.getSchedule().get(0).getDays()));
        assertEquals(entriesBefore + 1, count("route_schedules"));
    }

    @Test
    void deletingAChildDeletesEverythingThatBelongsToIt() throws Exception {
        addRoute(HOME, SCHOOL, 10, 5, EVERY_DAY);
        moveToSchool();
        moveToStreet();

        childService.delete(MIA);

        for (String table : List.of("zone_children", "routes", "trips", "events")) {
            assertEquals(0, count(table + " WHERE child_id = 2"), table);
        }
        // Everything from Leo stays
        assertEquals(1, childService.list(DEMO_FAMILY).size());
        assertEquals(2, count("routes"));
        assertEquals(4, count("zone_children"));
    }

    @Test
    void deletingAZoneDeletesItsRoutes() throws Exception {
        zoneService.delete(SCHOOL);

        assertEquals(0, count("routes"));
        assertEquals(0, count("route_schedule_days"));
        assertEquals(2, childService.list(DEMO_FAMILY).size());
    }

    @Test
    void sampleDataIsOnlyCreatedInAnEmptyDatabase() throws Exception {
        childService.delete(MIA);

        sampleData.run(null);

        assertEquals(List.of("Leo"), childService.list(DEMO_FAMILY).stream().map(Child::getName).toList());
        assertEquals(5, zoneService.list(DEMO_FAMILY).size());
    }

    @Test
    void resettingTheDemoKeepsTheOtherFamilies() throws Exception {
        Integer family = guardianService.register("Ana", "ana@example.com", "test-password").getFamily().getId();
        Child zoe = new Child();
        zoe.setFamilyId(family);
        zoe.setName("Zoe");
        zoe.setAge(7);
        childService.add(zoe);
        childService.delete(MIA);
        zoneService.delete(HOME);

        sampleData.reset();

        assertEquals(List.of("Leo", "Mia"), childService.list(DEMO_FAMILY).stream().map(Child::getName).toList());
        assertEquals(5, zoneService.list(DEMO_FAMILY).size());
        assertEquals(4, count("events"));
        assertEquals(List.of("Zoe"), childService.list(family).stream().map(Child::getName).toList());
    }

    // The movement starts first and is still open when the SOS arrives
    @Test
    void aMovementAtTheSameTimeDoesNotEraseAnSos() throws Exception {
        CountDownLatch moved = new CountDownLatch(1);
        CountDownLatch finishMove = new CountDownLatch(1);

        CompletableFuture<Void> move = CompletableFuture.runAsync(() ->
                new TransactionTemplate(transactionManager).executeWithoutResult(transaction -> {
                    try {
                        moveToStreet();
                        moved.countDown();
                        assertTrue(finishMove.await(10, TimeUnit.SECONDS));
                    } catch (Exception e) {
                        throw new IllegalStateException(e);
                    }
                }));
        assertTrue(moved.await(10, TimeUnit.SECONDS));

        CompletableFuture<Void> sos = CompletableFuture.runAsync(() -> eventController.sos(MIA));
        Thread.sleep(500);
        assertFalse(sos.isDone(), "the SOS waits for the movement");

        finishMove.countDown();
        move.get(10, TimeUnit.SECONDS);
        sos.get(10, TimeUnit.SECONDS);

        assertEquals(ChildStatus.ALERT, status());
        assertEquals(38.7300, childService.get(MIA).getLat());
        assertNotNull(activeTrip());
        assertEquals(List.of("LEFT Home", "ALERT null"), newEvents());
    }

    private int count(String tableAndFilter) {
        return jdbc.queryForObject("SELECT count(*) FROM " + tableAndFilter, Integer.class);
    }

    private ScheduleEntry entry(String time, String... days) {
        ScheduleEntry entry = new ScheduleEntry();
        entry.setTime(time);
        entry.setDays(List.of(days));
        return entry;
    }
}
