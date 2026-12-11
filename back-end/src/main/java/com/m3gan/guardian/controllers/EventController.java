package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.EventToEventDto;
import com.m3gan.guardian.dtos.EventDto;
import com.m3gan.guardian.dtos.EventReadDto;
import com.m3gan.guardian.enums.ChildStatus;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.EventNotFoundException;
import com.m3gan.guardian.models.Event;
import com.m3gan.guardian.enums.EventType;
import com.m3gan.guardian.services.ChildService;
import com.m3gan.guardian.services.EventService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import com.m3gan.guardian.models.Child;

import java.util.List;

@RestController
@RequestMapping("/api")
public class EventController {

    private final EventService eventService;
    private final ChildService childService;
    private final EventToEventDto eventToEventDto;

    public EventController(EventService eventService, ChildService childService, EventToEventDto eventToEventDto) {
        this.eventService = eventService;
        this.childService = childService;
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

            if (updated.getType() == EventType.ALERT) {
                updateAlertStatus(updated.getChildId());
            }

            return new ResponseEntity<>(eventToEventDto.convert(updated), HttpStatus.OK);

        } catch (EventNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    private void updateAlertStatus(Integer childId) {
        try {
            Child child = childService.get(childId);
            boolean hasUnreadAlert = eventService.listByChild(childId).stream()
                    .anyMatch(event -> event.getType() == EventType.ALERT && !event.isRead());

            if (hasUnreadAlert) {
                child.setStatus(ChildStatus.ALERT);
            } else if (child.getStatus() == ChildStatus.ALERT) {
                child.setStatus(ChildStatus.SAFE);
            }

        } catch (ChildNotFoundException e) {

        }
    }

    @PostMapping("/children/{id}/sos")
    public ResponseEntity<EventDto> sos(@PathVariable Integer id) {
        try {
            Child child = childService.get(id);
            child.setStatus(ChildStatus.ALERT);

            Event event = new Event();
            event.setChildId(id);
            event.setType(EventType.ALERT);
            event.setZone(null);
            event.setRead(false);

            Event saved = eventService.add(event);
            return new ResponseEntity<>(eventToEventDto.convert(saved), HttpStatus.CREATED);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}
