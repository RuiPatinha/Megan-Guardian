package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.EventToEventDto;
import com.m3gan.guardian.dtos.EventDto;
import com.m3gan.guardian.dtos.EventReadDto;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.security.FamilyAccess;
import com.m3gan.guardian.services.EventService;
import com.m3gan.guardian.services.SosService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class EventController {

    private static final String NEWEST = "" + Integer.MAX_VALUE;
    private static final String LIMIT = "50";
    private static final String LIMIT_MESSAGE = "Limit must be between 1 and 100";

    private final EventService eventService;
    private final SosService sosService;
    private final EventToEventDto eventToEventDto;
    private final CurrentGuardian currentGuardian;
    private final FamilyAccess familyAccess;

    public EventController(EventService eventService, SosService sosService,
                           EventToEventDto eventToEventDto, CurrentGuardian currentGuardian,
                           FamilyAccess familyAccess) {
        this.eventService = eventService;
        this.sosService = sosService;
        this.eventToEventDto = eventToEventDto;
        this.currentGuardian = currentGuardian;
        this.familyAccess = familyAccess;
    }

    // To read the next page, send the id of the oldest event received as "before"
    @GetMapping("/events")
    public List<EventDto> list(
            @RequestParam(required = false) Integer childId,
            @RequestParam(defaultValue = NEWEST) Integer before,
            @RequestParam(defaultValue = LIMIT) @Min(value = 1, message = LIMIT_MESSAGE)
            @Max(value = 100, message = LIMIT_MESSAGE) int limit) {

        if (childId == null) {
            return eventToEventDto.convert(eventService.list(currentGuardian.familyId(), before, limit));
        }
        return familyAccess.ownsChild(childId)
                ? eventToEventDto.convert(eventService.listByChild(childId, before, limit))
                : List.of();
    }

    @GetMapping("/events/attention")
    public List<EventDto> listAttention() {
        return eventToEventDto.convert(eventService.listAttention(currentGuardian.familyId()));
    }

    @GetMapping("/children/{childId}/events")
    public List<EventDto> listByChild(
            @PathVariable("childId") Integer id,
            @RequestParam(defaultValue = NEWEST) Integer before,
            @RequestParam(defaultValue = LIMIT) @Min(value = 1, message = LIMIT_MESSAGE)
            @Max(value = 100, message = LIMIT_MESSAGE) int limit) {

        return eventToEventDto.convert(eventService.listByChild(id, before, limit));
    }

    @PatchMapping("/events/{eventId}")
    public EventDto markRead(@PathVariable("eventId") Integer id, @Valid @RequestBody EventReadDto eventReadDto) {
        return eventToEventDto.convert(eventService.markRead(id, eventReadDto.getRead()));
    }

    @PostMapping("/children/{childId}/sos")
    public ResponseEntity<EventDto> sos(@PathVariable("childId") Integer id) {
        return new ResponseEntity<>(eventToEventDto.convert(sosService.report(id)), HttpStatus.CREATED);
    }

    @DeleteMapping("/children/{childId}/sos")
    public ResponseEntity<Void> resolveSos(@PathVariable("childId") Integer id) {
        sosService.resolve(id);
        return ResponseEntity.noContent().build();
    }
}
