package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.models.Zone;
import com.m3gan.guardian.utils.GeoUtils;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class ChildServiceImpl implements ChildService {

    private final Map<Integer, Child> children = new LinkedHashMap<>();
    private int nextId = 1;

    private final EventService eventService;
    private final ZoneService zoneService;
    private final RouteService routeService;

    // @Lazy: these services depend on ChildService, without it the beans depend on each other
    public ChildServiceImpl(EventService eventService, @Lazy ZoneService zoneService, @Lazy RouteService routeService) {
        this.eventService = eventService;
        this.zoneService = zoneService;
        this.routeService = routeService;
        addSample("Leo", 10, 38.7223, -9.1393);
        addSample("Mia", 8, 38.7139, -9.1334);
    }

    @Override
    public List<Child> list() {
        children.values().forEach(this::refreshLocation);
        return new ArrayList<>(children.values());
    }

    @Override
    public Child get(Integer id) throws ChildNotFoundException {
        Child child = Optional.ofNullable(children.get(id)).orElseThrow(ChildNotFoundException::new);
        refreshLocation(child);
        return child;
    }

    @Override
    public Child add(Child child) {
        if (child.getAge() == null) {
            child.setAge(0);
        }
        child.setId(nextId++);
        children.put(child.getId(), child);
        return child;
    }

    @Override
    public void delete(Integer id) throws ChildNotFoundException {
        Optional.ofNullable(children.remove(id)).orElseThrow(ChildNotFoundException::new);

        // cleanup: only reached if the child existed (a 404 deletes nothing)
        zoneService.removeChildFromAllZones(id);
        eventService.deleteByChild(id);
        routeService.deleteByChild(id);
    }

    @Override
    public Child update(Integer id, Child child) throws ChildNotFoundException {
        Child existing = get(id);
        existing.setName(child.getName());

        if (child.getAge() != null) {
            existing.setAge(child.getAge());
        }
        if (child.getAvatarId() != null) {
            existing.setAvatarId(child.getAvatarId());
        }
        return existing;
    }

    private void refreshLocation(Child child) {
        if (child.getLat() == null || child.getLng() == null) {
            return;
        }

        String location = zoneService.list().stream()
                .filter(zone -> zone.getChildIds().contains(child.getId()))
                .filter(zone -> GeoUtils.distanceInMeters(child.getLat(), child.getLng(), zone.getLat(), zone.getLng()) <= zone.getRadius())
                .map(Zone::getName)
                .reduce((first, second) -> second)
                .orElse("Unknown");

        child.setLocation(location);
    }


    private void addSample(String name, int age, double lat, double lng) {
        Child child = new Child();
        child.setId(nextId++);
        child.setName(name);
        child.setAge(age);
        child.setLat(lat);
        child.setLng(lng);
        child.setUpdatedAt(Instant.now());

        children.put(child.getId(), child);
    }
}