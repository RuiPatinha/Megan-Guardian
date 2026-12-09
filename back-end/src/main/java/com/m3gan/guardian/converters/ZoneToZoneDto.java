package com.m3gan.guardian.converters;

import com.m3gan.guardian.dtos.ZoneDto;
import com.m3gan.guardian.models.Zone;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class ZoneToZoneDto {

    public ZoneDto convert(Zone zone) {
        ZoneDto zoneDto = new ZoneDto();

        zoneDto.setId(zone.getId());
        zoneDto.setName(zone.getName());
        zoneDto.setLat(zone.getLat());
        zoneDto.setLng(zone.getLng());
        zoneDto.setRadius(zone.getRadius());
        zoneDto.setChildIds(new ArrayList<>(zone.getChildIds()));

        return zoneDto;
    }

    public List<ZoneDto> convert(List<Zone> zones) {
        return zones.stream()
                .map(this::convert)
                .toList();
    }
}
