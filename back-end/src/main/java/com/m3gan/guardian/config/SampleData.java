package com.m3gan.guardian.config;

import com.m3gan.guardian.enums.EventType;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.ScheduleEntry;
import com.m3gan.guardian.models.Zone;
import com.m3gan.guardian.repositories.ChildRepository;
import com.m3gan.guardian.repositories.EventRepository;
import com.m3gan.guardian.repositories.FamilyRepository;
import com.m3gan.guardian.repositories.RouteRepository;
import com.m3gan.guardian.repositories.ZoneRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

/** Fills the demo family when it is empty, and resets it when the application is online. */
@Component
public class SampleData implements ApplicationRunner {

    private final FamilyRepository familyRepository;
    private final ChildRepository childRepository;
    private final ZoneRepository zoneRepository;
    private final RouteRepository routeRepository;
    private final EventRepository eventRepository;
    private final boolean resetOnStart;

    public SampleData(FamilyRepository familyRepository, ChildRepository childRepository, ZoneRepository zoneRepository,
                      RouteRepository routeRepository, EventRepository eventRepository,
                      @Value("${guardian.demo.reset-on-start}") boolean resetOnStart) {
        this.familyRepository = familyRepository;
        this.childRepository = childRepository;
        this.zoneRepository = zoneRepository;
        this.routeRepository = routeRepository;
        this.eventRepository = eventRepository;
        this.resetOnStart = resetOnStart;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Integer family = demoFamily();

        if (resetOnStart) {
            reset();
        } else if (!childRepository.existsByFamilyId(family) && !zoneRepository.existsByFamilyId(family)) {
            fill(family);
        }
    }

    /** Deletes what the visitors changed in the demo family. Other families are not touched. */
    @Scheduled(cron = "${guardian.demo.reset-cron}")
    @Transactional
    public void reset() {
        Integer family = demoFamily();
        childRepository.deleteByFamily(family);
        zoneRepository.deleteByFamily(family);
        fill(family);
    }

    private Integer demoFamily() {
        return familyRepository.findByDemoTrue().orElseThrow().getId();
    }

    private void fill(Integer family) {

        Integer leo = addChild(family, "Leo", 10, 38.7223, -9.1393);
        Integer mia = addChild(family, "Mia", 8, 38.7139, -9.1334);

        Integer home = addZone(family, "Home", 38.7139, -9.1334, 100, leo, mia);
        Integer school = addZone(family, "School", 38.7223, -9.1393, 150, leo, mia);
        addZone(family, "Grandma's house", 38.708, -9.145, 80, leo, mia);
        addZone(family, "Soccer field", 38.715, -9.13, 50, leo);
        addZone(family, "Maya's house", 38.72, -9.14, 50, mia);

        addRoute(leo, home, school, "08:00", 5, 5);
        // short limit, so a late trip can be shown in a demo
        addRoute(leo, school, home, "17:00", 1, 0);

        addEvent(leo, EventType.LEFT, "Home", 50, true);
        addEvent(leo, EventType.ARRIVED, "School", 30, false);
        addEvent(mia, EventType.ARRIVED, "Home", 20, false);
        addEvent(mia, EventType.ALERT, null, 5, true);
    }

    private Integer addChild(Integer familyId, String name, int age, double lat, double lng) {
        Child child = new Child();
        child.setFamilyId(familyId);
        child.setName(name);
        child.setAge(age);
        child.setLat(lat);
        child.setLng(lng);
        child.setUpdatedAt(Instant.now());
        return childRepository.save(child).getId();
    }

    private Integer addZone(Integer familyId, String name, double lat, double lng, double radius, Integer... childIds) {
        Zone zone = new Zone();
        zone.setFamilyId(familyId);
        zone.setName(name);
        zone.setLat(lat);
        zone.setLng(lng);
        zone.setRadius(radius);
        zone.getChildIds().addAll(List.of(childIds));
        return zoneRepository.save(zone).getId();
    }

    private void addRoute(Integer childId, Integer fromZoneId, Integer toZoneId, String time,
                          int expectedMinutes, int lateAfter) {
        ScheduleEntry entry = new ScheduleEntry();
        entry.setDays(List.of("MON", "TUE", "WED", "THU", "FRI"));
        entry.setTime(time);

        Route route = new Route();
        route.setChildId(childId);
        route.setFromZoneId(fromZoneId);
        route.setToZoneId(toZoneId);
        route.setExpectedMinutes(expectedMinutes);
        route.setLateAfter(lateAfter);
        route.setSchedule(List.of(entry));
        routeRepository.save(route);
    }

    private void addEvent(Integer childId, EventType type, String zone, int minutesAgo, boolean read) {
        Event event = new Event();
        event.setChildId(childId);
        event.setType(type);
        event.setZone(zone);
        event.setTime(Instant.now().minus(Duration.ofMinutes(minutesAgo)));
        event.setRead(read);
        eventRepository.save(event);
    }
}
