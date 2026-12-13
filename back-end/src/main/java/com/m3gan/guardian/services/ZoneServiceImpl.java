package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import com.m3gan.guardian.models.Zone;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class ZoneServiceImpl implements ZoneService {

    private final Map<Integer, Zone> zones = new LinkedHashMap<>();
    private int nextId = 1;

    private final ChildService childService;
    private final RouteService routeService;

    public ZoneServiceImpl(ChildService childService, @Lazy RouteService routeService) {
        this.childService = childService;
        this.routeService = routeService;

        // same places as the frontend fake data; children 1 and 2 are the samples in ChildServiceImpl
        addSample("Home", 38.7139, -9.1334, 100, 1, 2);
        addSample("School", 38.7223, -9.1393, 150, 1, 2);
        addSample("Grandma's house", 38.708, -9.145, 80, 1, 2);
        addSample("Soccer field", 38.715, -9.13, 50, 1);
        addSample("Maya's house", 38.72, -9.14, 50, 2);
    }

    @Override
    public List<Zone> list() {
        return new ArrayList<>(zones.values());
    }

    @Override
    public List<Zone> listByChild(Integer childId) throws ChildNotFoundException {
        childService.get(childId);

        return zones.values().stream()
                .filter(zone -> zone.getChildIds().contains(childId))
                .toList();
    }

    @Override
    public Zone get(Integer id) throws ZoneNotFoundException {
        return Optional.ofNullable(zones.get(id)).orElseThrow(ZoneNotFoundException::new);
    }

    @Override
    public Zone add(Zone zone) {
        zone.setId(nextId++);
        zones.put(zone.getId(), zone);
        return zone;
    }

    @Override
    public Zone update(Integer id, Zone zone) throws ZoneNotFoundException {
        Zone existing = get(id);
        existing.setName(zone.getName());
        existing.setLat(zone.getLat());
        existing.setLng(zone.getLng());
        existing.setRadius(zone.getRadius());
        return existing;
    }

    @Override
    public void delete(Integer id) throws ZoneNotFoundException {
        Optional.ofNullable(zones.remove(id)).orElseThrow(ZoneNotFoundException::new);
        routeService.deleteByZone(id);
    }

    @Override
    public void assignChild(Integer zoneId, Integer childId) throws ZoneNotFoundException, ChildNotFoundException {
        Zone zone = get(zoneId);
        childService.get(childId);
        zone.getChildIds().add(childId);
    }

    @Override
    public void removeChild(Integer zoneId, Integer childId) throws ZoneNotFoundException, ChildNotFoundException {
        Zone zone = get(zoneId);
        childService.get(childId);
        zone.getChildIds().remove(childId);
    }

    @Override
    public void removeChildFromAllZones(Integer childId) {
        zones.values().forEach(zone -> zone.getChildIds().removeIf(id -> id.equals(childId)));
    }

    private void addSample(String name, double lat, double lng, double radius, Integer... childIds) {
        Zone zone = new Zone();
        zone.setId(nextId++);
        zone.setName(name);
        zone.setLat(lat);
        zone.setLng(lng);
        zone.setRadius(radius);
        zone.getChildIds().addAll(Arrays.asList(childIds));

        zones.put(zone.getId(), zone);
    }
}
