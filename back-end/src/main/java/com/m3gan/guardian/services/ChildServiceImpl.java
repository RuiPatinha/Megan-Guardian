package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.models.Zone;
import com.m3gan.guardian.repositories.ChildRepository;
import com.m3gan.guardian.repositories.ZoneRepository;
import com.m3gan.guardian.utils.GeoUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ChildServiceImpl implements ChildService {

    private final ChildRepository childRepository;
    private final ZoneRepository zoneRepository;

    public ChildServiceImpl(ChildRepository childRepository, ZoneRepository zoneRepository) {
        this.childRepository = childRepository;
        this.zoneRepository = zoneRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Child> list(Integer familyId) {
        List<Child> children = childRepository.findByFamilyIdOrderById(familyId);
        List<Zone> zones = zoneRepository.findByFamilyIdOrderById(familyId);
        children.forEach(child -> refreshLocation(child, zones));
        return children;
    }

    @Override
    @Transactional(readOnly = true)
    public Child get(Integer id) throws ChildNotFoundException {
        Child child = childRepository.findById(id).orElseThrow(ChildNotFoundException::new);
        refreshLocation(child, zoneRepository.findByChild(id));
        return child;
    }

    @Override
    @Transactional
    public Child add(Child child) {
        if (child.getAge() == null) {
            child.setAge(0);
        }
        return childRepository.save(child);
    }

    // The database also deletes the child's events, trips, routes and zone assignments
    @Override
    @Transactional
    public void delete(Integer id) throws ChildNotFoundException {
        childRepository.delete(childRepository.findForUpdate(id).orElseThrow(ChildNotFoundException::new));
    }

    @Override
    @Transactional
    public Child update(Integer id, Child child) throws ChildNotFoundException {
        Child existing = childRepository.findForUpdate(id).orElseThrow(ChildNotFoundException::new);
        existing.setName(child.getName());

        if (child.getAge() != null) {
            existing.setAge(child.getAge());
        }
        if (child.getAvatarId() != null) {
            existing.setAvatarId(child.getAvatarId());
        }
        refreshLocation(existing, zoneRepository.findByChild(id));
        return existing;
    }

    private void refreshLocation(Child child, List<Zone> zones) {
        if (child.getLat() == null || child.getLng() == null) {
            return;
        }

        String location = zones.stream()
                .filter(zone -> zone.getChildIds().contains(child.getId()))
                .filter(zone -> GeoUtils.distanceInMeters(child.getLat(), child.getLng(), zone.getLat(), zone.getLng()) <= zone.getRadius())
                .map(Zone::getName)
                .reduce((first, second) -> second)
                .orElse("Unknown");

        child.setLocation(location);
    }
}
