package com.m3gan.guardian.security;

import com.m3gan.guardian.repositories.ChildRepository;
import com.m3gan.guardian.repositories.EventRepository;
import com.m3gan.guardian.repositories.RouteRepository;
import com.m3gan.guardian.repositories.ZoneRepository;
import org.springframework.stereotype.Component;

/** Answers if something belongs to the family of the logged-in guardian. */
@Component
public class FamilyAccess {

    private final CurrentGuardian currentGuardian;
    private final ChildRepository childRepository;
    private final ZoneRepository zoneRepository;
    private final RouteRepository routeRepository;
    private final EventRepository eventRepository;

    public FamilyAccess(CurrentGuardian currentGuardian, ChildRepository childRepository,
                        ZoneRepository zoneRepository, RouteRepository routeRepository,
                        EventRepository eventRepository) {
        this.currentGuardian = currentGuardian;
        this.childRepository = childRepository;
        this.zoneRepository = zoneRepository;
        this.routeRepository = routeRepository;
        this.eventRepository = eventRepository;
    }

    public boolean ownsChild(Integer id) {
        return childRepository.existsByIdAndFamilyId(id, currentGuardian.familyId());
    }

    public boolean ownsZone(Integer id) {
        return zoneRepository.existsByIdAndFamilyId(id, currentGuardian.familyId());
    }

    public boolean ownsRoute(Integer id) {
        return routeRepository.findById(id).filter(route -> ownsChild(route.getChildId())).isPresent();
    }

    public boolean ownsEvent(Integer id) {
        return eventRepository.findById(id).filter(event -> ownsChild(event.getChildId())).isPresent();
    }
}
