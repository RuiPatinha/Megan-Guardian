package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import com.m3gan.guardian.models.Zone;

import java.util.List;

public interface ZoneService {

    List<Zone> list();

    List<Zone> listByChild(Integer childId) throws ChildNotFoundException;

    Zone get(Integer id) throws ZoneNotFoundException;

    Zone add(Zone zone);

    Zone update(Integer id, Zone zone) throws ZoneNotFoundException;

    void delete(Integer id) throws ZoneNotFoundException;

    void assignChild(Integer zoneId, Integer childId) throws ZoneNotFoundException, ChildNotFoundException;

    void removeChild(Integer zoneId, Integer childId) throws ZoneNotFoundException, ChildNotFoundException;

    /** Removes a child from every zone. Used when the child is deleted, so it does not check that the child exists. */
    void removeChildFromAllZones(Integer childId);
}
