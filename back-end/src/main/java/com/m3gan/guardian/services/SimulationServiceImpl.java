package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.*;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.models.Zone;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simulates a child walking to a zone, as there is no real GPS device.
 *
 * We don't have a real GPS, so we fake the child walking to a zone.
 * start() just notes where the child is going, and every 2 seconds
 * we move them one step closer. The geofencing takes care of the events.
 */
@Service
public class SimulationServiceImpl implements SimulationService {

    private static final int STEPS = 20;

    private final ChildService childService;
    private final ZoneService zoneService;
    private final LocationService locationService;

    // Concurrent because requests and the scheduler run on different threads
    private final Map<Integer, Walk> walks = new ConcurrentHashMap<>();

    public SimulationServiceImpl(ChildService childService, ZoneService zoneService, LocationService locationService) {
        this.childService = childService;
        this.zoneService = zoneService;
        this.locationService = locationService;
    }

    @Override
    public void start(Integer childId, Integer zoneId) throws ChildNotFoundException, ZoneNotFoundException,
            InvalidSimulationException, SimulationAlreadyRunningException {

        Child child = childService.get(childId);
        Zone zone = zoneService.get(zoneId);

        // A zone from another family gives the same answer as one that does not exist
        if (!zone.getFamilyId().equals(child.getFamilyId())) {
            throw new ZoneNotFoundException();
        }

        if (child.getLat() == null || child.getLng() == null) {
            throw new InvalidSimulationException("The child has no position yet");
        }
        if (!zone.getChildIds().contains(childId)) {
            throw new InvalidSimulationException("The zone is not assigned to this child");
        }

        Walk walk = new Walk(child.getLat(), child.getLng(), zone.getLat(), zone.getLng());

        if (walks.putIfAbsent(childId, walk) != null) {
            throw new SimulationAlreadyRunningException();
        }
    }

    @Override
    public void stop(Integer childId) throws SimulationNotRunningException {
        if (walks.remove(childId) == null) {
            throw new SimulationNotRunningException();
        }
    }

    private static class Walk {

        private final double startLat;
        private final double startLng;
        private final double endLat;
        private final double endLng;
        private int step;

        private Walk(double startLat, double startLng, double endLat, double endLng) {
            this.startLat = startLat;
            this.startLng = startLng;
            this.endLat = endLat;
            this.endLng = endLng;
        }
    }

    // Called by Spring every 2 seconds
    @Scheduled(fixedRate = 2000)
    public void tick() {
        walks.forEach(this::moveOneStep);
    }

    private void moveOneStep(Integer childId, Walk walk) {
        walk.step++;
        double progress = (double) walk.step / STEPS;
        double lat = walk.startLat + (walk.endLat - walk.startLat) * progress;
        double lng = walk.startLng + (walk.endLng - walk.startLng) * progress;

        // Removed before the last move, so an error there does not leave the walk running
        if (walk.step >= STEPS) {
            walks.remove(childId, walk);
        }

        try {
            locationService.move(childId, lat, lng);

        } catch (ChildNotFoundException e) {
            // The child was deleted during the walk
            walks.remove(childId, walk);
        }
    }
}