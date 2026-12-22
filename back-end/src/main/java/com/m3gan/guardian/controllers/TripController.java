package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.TripToTripDto;
import com.m3gan.guardian.dtos.ActiveTripDto;
import com.m3gan.guardian.dtos.FinishedTripDto;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.services.TripService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/children/{childId}/trips")
public class TripController {

    private final TripService tripService;
    private final TripToTripDto tripToTripDto;

    public TripController(TripService tripService, TripToTripDto tripToTripDto) {
        this.tripService = tripService;
        this.tripToTripDto = tripToTripDto;
    }

    @GetMapping("/active")
    public ResponseEntity<ActiveTripDto> active(@PathVariable("childId") Integer id) {
        try {
            return tripService.getActive(id)
                    .map(trip -> new ResponseEntity<>(tripToTripDto.toActive(trip), HttpStatus.OK))
                    .orElse(new ResponseEntity<>(HttpStatus.NO_CONTENT));

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping
    public ResponseEntity<List<FinishedTripDto>> list(@PathVariable("childId") Integer id) {
        try {
            List<FinishedTripDto> trips = tripService.list(id).stream()
                    .map(tripToTripDto::toFinished)
                    .toList();
            return new ResponseEntity<>(trips, HttpStatus.OK);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}
