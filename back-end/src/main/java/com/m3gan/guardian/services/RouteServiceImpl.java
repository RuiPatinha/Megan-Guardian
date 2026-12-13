package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.InvalidRouteException;
import com.m3gan.guardian.exceptions.RouteNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.ScheduleEntry;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class RouteServiceImpl implements RouteService {

    private final ChildService childService;
    private final ZoneService zoneService;

    private final Map<Integer, Route> routes = new ConcurrentHashMap<>();
    private final AtomicInteger nextId = new AtomicInteger(1);

    public RouteServiceImpl(ChildService childService, ZoneService zoneService) {
        this.childService = childService;
        this.zoneService = zoneService;

        // sample data: Leo goes from Home (1) to School (2) and back
        addSample(1, 1, 2, "08:00", 5, 5);
        // short limit, so a late trip can be shown in a demo
        addSample(1, 2, 1, "17:00", 1, 0);
    }

    @Override
    public List<Route> list() {
        return routes.values().stream()
                .sorted(Comparator.comparing(Route::getId))
                .toList();
    }

    @Override
    public List<Route> listByChild(Integer childId) throws ChildNotFoundException {
        childService.get(childId);

        return list().stream()
                .filter(route -> route.getChildId().equals(childId))
                .toList();
    }

    @Override
    public Route add(Route route) throws ChildNotFoundException, ZoneNotFoundException, InvalidRouteException {
        validate(route);
        route.setId(nextId.getAndIncrement());
        routes.put(route.getId(), route);
        return route;
    }

    @Override
    public Route update(Integer id, Route route) throws RouteNotFoundException, ChildNotFoundException,
            ZoneNotFoundException, InvalidRouteException {

        if (!routes.containsKey(id)) {
            throw new RouteNotFoundException();
        }
        validate(route);
        route.setId(id);
        routes.put(id, route);
        return route;
    }

    @Override
    public void delete(Integer id) throws RouteNotFoundException {
        if (routes.remove(id) == null) {
            throw new RouteNotFoundException();
        }
    }

    @Override
    public void deleteByChild(Integer childId) {
        routes.values().removeIf(route -> route.getChildId().equals(childId));
    }

    @Override
    public void deleteByZone(Integer zoneId) {
        routes.values().removeIf(route ->
                route.getFromZoneId().equals(zoneId) || route.getToZoneId().equals(zoneId));
    }

    private void validate(Route route) throws ChildNotFoundException, ZoneNotFoundException, InvalidRouteException {
        childService.get(route.getChildId());
        zoneService.get(route.getFromZoneId());
        zoneService.get(route.getToZoneId());

        if (route.getFromZoneId().equals(route.getToZoneId())) {
            throw new InvalidRouteException("Departure and destination must be different");
        }
    }

    private void addSample(Integer childId, Integer fromZoneId, Integer toZoneId, String time,
                           int expectedMinutes, int lateAfter) {
        ScheduleEntry entry = new ScheduleEntry();
        entry.setDays(List.of("MON", "TUE", "WED", "THU", "FRI"));
        entry.setTime(time);

        Route route = new Route();
        route.setId(nextId.getAndIncrement());
        route.setChildId(childId);
        route.setFromZoneId(fromZoneId);
        route.setToZoneId(toZoneId);
        route.setExpectedMinutes(expectedMinutes);
        route.setLateAfter(lateAfter);
        route.setSchedule(List.of(entry));
        routes.put(route.getId(), route);
    }
}
