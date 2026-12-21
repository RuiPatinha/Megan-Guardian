package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.InvalidRouteException;
import com.m3gan.guardian.exceptions.RouteNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.repositories.RouteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RouteServiceImpl implements RouteService {

    private final ChildService childService;
    private final ZoneService zoneService;
    private final RouteRepository routeRepository;

    public RouteServiceImpl(ChildService childService, ZoneService zoneService, RouteRepository routeRepository) {
        this.childService = childService;
        this.zoneService = zoneService;
        this.routeRepository = routeRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Route> list() {
        return routeRepository.findAllByOrderById();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Route> listByChild(Integer childId) throws ChildNotFoundException {
        childService.get(childId);
        return routeRepository.findByChildIdOrderById(childId);
    }

    @Override
    @Transactional
    public Route add(Route route) throws ChildNotFoundException, ZoneNotFoundException, InvalidRouteException {
        validate(route);
        return routeRepository.save(route);
    }

    @Override
    @Transactional
    public Route update(Integer id, Route route) throws RouteNotFoundException, ChildNotFoundException,
            ZoneNotFoundException, InvalidRouteException {

        Route existing = routeRepository.findById(id).orElseThrow(RouteNotFoundException::new);
        validate(route);

        existing.setChildId(route.getChildId());
        existing.setFromZoneId(route.getFromZoneId());
        existing.setToZoneId(route.getToZoneId());
        existing.setExpectedMinutes(route.getExpectedMinutes());
        existing.setLateAfter(route.getLateAfter());
        // Changed in place, so the old schedule entries are deleted
        existing.getSchedule().clear();
        existing.getSchedule().addAll(route.getSchedule());
        return existing;
    }

    @Override
    @Transactional
    public void delete(Integer id) throws RouteNotFoundException {
        routeRepository.delete(routeRepository.findById(id).orElseThrow(RouteNotFoundException::new));
    }

    private void validate(Route route) throws ChildNotFoundException, ZoneNotFoundException, InvalidRouteException {
        childService.get(route.getChildId());
        zoneService.get(route.getFromZoneId());
        zoneService.get(route.getToZoneId());

        if (route.getFromZoneId().equals(route.getToZoneId())) {
            throw new InvalidRouteException("Departure and destination must be different");
        }
    }
}
