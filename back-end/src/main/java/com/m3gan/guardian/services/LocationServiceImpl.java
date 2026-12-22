package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.enums.EventType;
import com.m3gan.guardian.models.Zone;
import com.m3gan.guardian.repositories.ChildRepository;
import com.m3gan.guardian.utils.GeoUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Every time a child moves, we check their zones.
 * If they were outside and now they're inside, they ARRIVED.
 * If they were inside and now they're outside, they LEFT.
 */

@Service
public class LocationServiceImpl implements LocationService {

    private final ChildRepository childRepository;
    private final ZoneService zoneService;
    private final EventService eventService;
    private final TripService tripService;

    public LocationServiceImpl(ChildRepository childRepository, ZoneService zoneService, EventService eventService, TripService tripService) {
        this.childRepository = childRepository;
        this.zoneService = zoneService;
        this.eventService = eventService;
        this.tripService = tripService;
    }

    @Override
    @Transactional
    public Child move(Integer childId, double lat, double lng) throws ChildNotFoundException {
        Child child = childRepository.findForUpdate(childId).orElseThrow(ChildNotFoundException::new);
        // The first position only sets the starting point, it creates no events
        boolean hasPrevious = child.getLat() != null && child.getLng() != null;
        String location = "Unknown";
        List<String> arrived = new ArrayList<>();

        for (Zone zone : zoneService.listByChild(childId)) {
            boolean isInside = isInside(zone, lat, lng);

            if (hasPrevious && isInside != isInside(zone, child.getLat(), child.getLng())) {
                if (isInside) {
                    arrived.add(zone.getName());
                } else {
                    addEvent(childId, EventType.LEFT, zone.getName(), false);
                    tripService.start(childId, zone.getName());
                }
            }
            if (isInside) {
                location = zone.getName();
            }
        }

        // ARRIVED events are created after the LEFT ones, so the timeline reads in order
        for (String name : arrived) {
            boolean late = tripService.finish(childId, name);
            addEvent(childId, EventType.ARRIVED, name, late);
        }

        child.setLat(lat);
        child.setLng(lng);
        child.setLocation(location);
        child.setUpdatedAt(Instant.now());
        return child;
    }

    private boolean isInside(Zone zone, double lat, double lng) {
        return GeoUtils.distanceInMeters(lat, lng, zone.getLat(), zone.getLng()) <= zone.getRadius();
    }

    private void addEvent(Integer childId, EventType type, String zone, boolean late) {
        Event event = new Event();
        event.setChildId(childId);
        event.setType(type);
        event.setZone(zone);
        event.setLate(late);
        eventService.add(event);
    }
}