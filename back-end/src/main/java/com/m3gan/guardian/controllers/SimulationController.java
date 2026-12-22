package com.m3gan.guardian.controllers;

import com.m3gan.guardian.dtos.SimulationDto;
import com.m3gan.guardian.exceptions.*;
import com.m3gan.guardian.services.SimulationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/children/{childId}/simulation")
public class SimulationController {

    private final SimulationService simulationService;

    public SimulationController(SimulationService simulationService) {
        this.simulationService = simulationService;
    }

    @PostMapping
    public ResponseEntity<Void> start(@PathVariable("childId") Integer id,
                                      @Valid @RequestBody SimulationDto simulationDto,
                                      BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            simulationService.start(id, simulationDto.getToZoneId());
            return new ResponseEntity<>(HttpStatus.CREATED);

        } catch (ChildNotFoundException | ZoneNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);

        } catch (InvalidSimulationException e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);

        } catch (SimulationAlreadyRunningException e) {
            return new ResponseEntity<>(HttpStatus.CONFLICT);
        }
    }

    @DeleteMapping
    public ResponseEntity<Void> stop(@PathVariable("childId") Integer id) {
        try {
            simulationService.stop(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);

        } catch (SimulationNotRunningException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}