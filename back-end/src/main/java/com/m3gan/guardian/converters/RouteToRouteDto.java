package com.m3gan.guardian.converters;

import com.m3gan.guardian.dtos.RouteDto;
import com.m3gan.guardian.dtos.ScheduleEntryDto;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.ScheduleEntry;
import org.springframework.stereotype.Component;

@Component
public class RouteToRouteDto {

    public RouteDto convert(Route route) {
        RouteDto dto = new RouteDto();
        dto.setId(route.getId());
        dto.setChildId(route.getChildId());
        dto.setFromZoneId(route.getFromZoneId());
        dto.setToZoneId(route.getToZoneId());
        dto.setExpectedMinutes(route.getExpectedMinutes());
        dto.setLateAfter(route.getLateAfter());
        dto.setSchedule(route.getSchedule().stream().map(this::toEntryDto).toList());
        return dto;
    }

    private ScheduleEntryDto toEntryDto(ScheduleEntry entry) {
        ScheduleEntryDto dto = new ScheduleEntryDto();
        dto.setDays(entry.getDays());
        dto.setTime(entry.getTime());
        return dto;
    }
}
