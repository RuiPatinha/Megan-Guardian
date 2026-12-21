package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.EventToEventDto;
import com.m3gan.guardian.dtos.EventDto;
import com.m3gan.guardian.dtos.EventReadDto;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.EventNotFoundException;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.services.ChildService;
import com.m3gan.guardian.services.EventService;
import com.m3gan.guardian.services.SosService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class EventController {

    private final EventService eventService;
    private final ChildService childService;
    private final SosService sosService;
    private final EventToEventDto eventToEventDto;

    public EventController(EventService eventService, ChildService childService, SosService sosService,
                           EventToEventDto eventToEventDto) {
        this.eventService = eventService;
        this.childService = childService;
        this.sosService = sosService;
        this.eventToEventDto = eventToEventDto;
    }

    @GetMapping("/events")
    public List<EventDto> list(@RequestParam(required = false) Integer childId) {
        List<Event> events = (childId == null)
                ? eventService.list()
                : eventService.listByChild(childId);

        return eventToEventDto.convert(events);
    }

    @GetMapping("/children/{id}/events")
    public ResponseEntity<List<EventDto>> listByChild(@PathVariable Integer id) {
        try {
            childService.get(id);
            return new ResponseEntity<>(eventToEventDto.convert(eventService.listByChild(id)), HttpStatus.OK);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PatchMapping("/events/{id}")
    public ResponseEntity<EventDto> markRead(@PathVariable Integer id,
                                             @Valid @RequestBody EventReadDto eventReadDto,
                                             BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            Event updated = eventService.markRead(id, eventReadDto.getRead());
            return new ResponseEntity<>(eventToEventDto.convert(updated), HttpStatus.OK);

        } catch (EventNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/children/{id}/sos")
    public ResponseEntity<EventDto> sos(@PathVariable Integer id) {
        try {
            Event saved = sosService.report(id);
            return new ResponseEntity<>(eventToEventDto.convert(saved), HttpStatus.CREATED);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/children/{id}/sos")
    public ResponseEntity<Void> resolveSos(@PathVariable Integer id) {
        try {
            sosService.resolve(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}
