package com.m3gan.guardian.converters;

import com.m3gan.guardian.dtos.ActiveTripDto;
import com.m3gan.guardian.dtos.FinishedTripDto;
import com.m3gan.guardian.models.Trip;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Component
public class TripToTripDto {

    private static final DateTimeFormatter TIME_FORMAT =
            DateTimeFormatter.ofPattern("HH:mm").withZone(ZoneId.systemDefault());

    private static final DateTimeFormatter DAY_FORMAT =
            DateTimeFormatter.ofPattern("EEE", Locale.ENGLISH).withZone(ZoneId.systemDefault());

    public ActiveTripDto toActive(Trip trip) {
        ActiveTripDto dto = new ActiveTripDto();
        dto.setFrom(trip.getFromZone());
        dto.setLeftAt(TIME_FORMAT.format(trip.getLeftAt()));
        return dto;
    }

    public FinishedTripDto toFinished(Trip trip) {
        FinishedTripDto dto = new FinishedTripDto();
        dto.setDay(DAY_FORMAT.format(trip.getLeftAt()));
        dto.setFrom(trip.getFromZone());
        dto.setTo(trip.getToZone());
        long seconds = Duration.between(trip.getLeftAt(), trip.getArrivedAt()).toSeconds();
        dto.setMinutes((long) Math.ceil(seconds / 60.0));
        return dto;
    }
}
