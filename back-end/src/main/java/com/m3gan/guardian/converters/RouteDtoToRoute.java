package com.m3gan.guardian.converters;

import com.m3gan.guardian.dtos.RouteDto;
import com.m3gan.guardian.dtos.ScheduleEntryDto;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.models.ScheduleEntry;
import org.springframework.stereotype.Component;

@Component
public class RouteDtoToRoute {

    public Route convert(RouteDto dto) {
        Route route = new Route();
        route.setChildId(dto.getChildId());
        route.setFromZoneId(dto.getFromZoneId());
        route.setToZoneId(dto.getToZoneId());
        route.setExpectedMinutes(dto.getExpectedMinutes());
        route.setLateAfter(dto.getLateAfter());
        route.setSchedule(dto.getSchedule().stream().map(this::toEntry).toList());
        return route;
    }

    private ScheduleEntry toEntry(ScheduleEntryDto dto) {
        ScheduleEntry entry = new ScheduleEntry();
        entry.setDays(dto.getDays());
        entry.setTime(dto.getTime());
        return entry;
    }
}
