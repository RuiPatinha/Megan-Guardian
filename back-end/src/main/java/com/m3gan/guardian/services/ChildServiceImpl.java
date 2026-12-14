package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;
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
        addSample("Mia", 8, 38.7185, -9.1365);
    }

    @Override
    public List<Child> list() {
        return new ArrayList<>(children.values());
    }

    @Override
    public Child get(Integer id) throws ChildNotFoundException {
        return Optional.ofNullable(children.get(id)).orElseThrow(ChildNotFoundException::new);
    }

    @Override
    public Child add(Child child) {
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
        existing.setAge(child.getAge());

        if (child.getAvatarId() != null) {
            existing.setAvatarId(child.getAvatarId());
        }
        return existing;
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