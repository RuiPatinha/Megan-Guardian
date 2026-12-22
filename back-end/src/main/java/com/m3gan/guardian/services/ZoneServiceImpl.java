package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import com.m3gan.guardian.models.Zone;
import com.m3gan.guardian.repositories.ChildRepository;
import com.m3gan.guardian.repositories.ZoneRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ZoneServiceImpl implements ZoneService {

    private final ZoneRepository zoneRepository;
    private final ChildRepository childRepository;

    public ZoneServiceImpl(ZoneRepository zoneRepository, ChildRepository childRepository) {
        this.zoneRepository = zoneRepository;
        this.childRepository = childRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Zone> list(Integer familyId) {
        return zoneRepository.findByFamilyIdOrderById(familyId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Zone> listByChild(Integer childId) throws ChildNotFoundException {
        if (!childRepository.existsById(childId)) {
            throw new ChildNotFoundException();
        }
        return zoneRepository.findByChild(childId);
    }

    @Override
    @Transactional(readOnly = true)
    public Zone get(Integer id) throws ZoneNotFoundException {
        return zoneRepository.findById(id).orElseThrow(ZoneNotFoundException::new);
    }

    @Override
    @Transactional
    public Zone add(Zone zone) {
        return zoneRepository.save(zone);
    }

    @Override
    @Transactional
    public Zone update(Integer id, Zone zone) throws ZoneNotFoundException {
        Zone existing = get(id);
        existing.setName(zone.getName());
        existing.setLat(zone.getLat());
        existing.setLng(zone.getLng());
        existing.setRadius(zone.getRadius());
        return existing;
    }

    // The database also deletes the routes that use the zone
    @Override
    @Transactional
    public void delete(Integer id) throws ZoneNotFoundException {
        zoneRepository.delete(get(id));
    }

    @Override
    @Transactional
    public void assignChild(Integer zoneId, Integer childId) throws ZoneNotFoundException, ChildNotFoundException {
        lockChild(childId);
        get(zoneId).getChildIds().add(childId);
    }

    @Override
    @Transactional
    public void removeChild(Integer zoneId, Integer childId) throws ZoneNotFoundException, ChildNotFoundException {
        lockChild(childId);
        get(zoneId).getChildIds().remove(childId);
    }

    private void lockChild(Integer childId) throws ChildNotFoundException {
        childRepository.findForUpdate(childId).orElseThrow(ChildNotFoundException::new);
    }
}
