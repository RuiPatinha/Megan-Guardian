package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.ChildToChildDto;
import com.m3gan.guardian.dtos.ChildDto;
import com.m3gan.guardian.dtos.PositionDto;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.services.LocationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/children/{childId}/locations")
public class LocationController {

    private final LocationService locationService;
    private final ChildToChildDto childToChildDto;

    public LocationController(LocationService locationService, ChildToChildDto childToChildDto) {
        this.locationService = locationService;
        this.childToChildDto = childToChildDto;
    }

    @PostMapping
    public ResponseEntity<ChildDto> add(@PathVariable("childId") Integer id,
                                        @Valid @RequestBody PositionDto position,
                                        BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            Child child = locationService.move(id, position.getLat(), position.getLng());
            return new ResponseEntity<>(childToChildDto.convert(child), HttpStatus.CREATED);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}