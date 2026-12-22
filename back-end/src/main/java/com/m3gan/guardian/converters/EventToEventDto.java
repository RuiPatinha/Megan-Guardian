package com.m3gan.guardian.converters;

import com.m3gan.guardian.dtos.EventDto;
import com.m3gan.guardian.models.Event;
import org.springframework.stereotype.Component;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Component
public class EventToEventDto {

    // the contract wants "HH:mm"
    private static final DateTimeFormatter TIME_FORMAT =
            DateTimeFormatter.ofPattern("HH:mm").withZone(ZoneId.systemDefault());

    public EventDto convert(Event event) {
        EventDto eventDto = new EventDto();

        eventDto.setId(event.getId());
        eventDto.setChildId(event.getChildId());
        eventDto.setType(event.getType().name());
        eventDto.setZone(event.getZone());
        eventDto.setTime(TIME_FORMAT.format(event.getTime()));
        eventDto.setRead(event.isRead());
        eventDto.setLate(event.isLate());

        return eventDto;
    }

    public List<EventDto> convert(List<Event> events) {
        return events.stream()
                .map(this::convert)
                .toList();
    }
}
