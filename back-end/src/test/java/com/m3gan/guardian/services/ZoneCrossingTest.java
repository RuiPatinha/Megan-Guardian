package com.m3gan.guardian.services;

import com.m3gan.guardian.models.Child;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ZoneCrossingTest extends ServiceTestBase {

    @Test
    void leavingAZoneCreatesLeft() throws Exception {
        moveToStreet();

        assertEquals(List.of("LEFT Home"), newEvents());
        assertEquals("Unknown", childService.get(MIA).getLocation());
    }

    @Test
    void enteringAZoneCreatesArrived() throws Exception {
        moveToStreet();
        moveToSchool();

        assertEquals(List.of("LEFT Home", "ARRIVED School"), newEvents());
        assertEquals("School", childService.get(MIA).getLocation());
    }

    @Test
    void theRadiusIsTheBoundary() throws Exception {
        // Home has a radius of 100 m: about 89 m from the center, then about 111 m
        locationService.move(MIA, 38.7147, -9.1334);
        assertTrue(newEvents().isEmpty());

        locationService.move(MIA, 38.7149, -9.1334);
        assertEquals(List.of("LEFT Home"), newEvents());
    }

    @Test
    void stayingOutsideCreatesNoMoreEvents() throws Exception {
        moveToStreet();
        locationService.move(MIA, 38.7310, -9.1210);

        assertEquals(List.of("LEFT Home"), newEvents());
    }

    @Test
    void jumpingBetweenZonesCreatesLeftBeforeArrived() throws Exception {
        moveToSchool();
        // Home comes before School in the zone list, so also check the way back
        moveToHome();

        assertEquals(List.of("LEFT Home", "ARRIVED School", "LEFT School", "ARRIVED Home"), newEvents());
    }

    @Test
    void zonesOfOtherChildrenAreIgnored() throws Exception {
        moveToStreet();
        // Soccer field belongs only to Leo
        locationService.move(MIA, 38.715, -9.13);

        assertEquals(List.of("LEFT Home"), newEvents());
        assertEquals("Unknown", childService.get(MIA).getLocation());
    }

    @Test
    void firstPositionCreatesNoEvents() throws Exception {
        Child child = new Child();
        child.setFamilyId(DEMO_FAMILY);
        child.setName("Ana");
        child.setAge(9);
        Integer id = childService.add(child).getId();
        zoneService.assignChild(HOME, id);

        locationService.move(id, 38.7139, -9.1334);

        assertTrue(eventService.listByChild(id).isEmpty());
        assertEquals("Home", childService.get(id).getLocation());
    }
}
