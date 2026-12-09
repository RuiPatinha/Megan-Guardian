package com.m3gan.guardian.converters;

import com.m3gan.guardian.dtos.ZoneDto;
import com.m3gan.guardian.models.Zone;
import org.springframework.stereotype.Component;

@Component
public class ZoneDtoToZone {

    // childIds is not copied: children are assigned with their own endpoints
    public Zone convert(ZoneDto zoneDto) {
        Zone zone = new Zone();

        zone.setName(zoneDto.getName());
        zone.setLat(zoneDto.getLat());
        zone.setLng(zoneDto.getLng());
        zone.setRadius(zoneDto.getRadius());

        return zone;
    }
}
