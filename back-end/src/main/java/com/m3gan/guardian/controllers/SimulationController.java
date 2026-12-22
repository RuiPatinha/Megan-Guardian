package com.m3gan.guardian.controllers;

import com.m3gan.guardian.dtos.SimulationDto;
import com.m3gan.guardian.services.SimulationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
                                      @Valid @RequestBody SimulationDto simulationDto) {
        simulationService.start(id, simulationDto.getToZoneId());
        return new ResponseEntity<>(HttpStatus.CREATED);
    }

    @DeleteMapping
    public ResponseEntity<Void> stop(@PathVariable("childId") Integer id) {
        simulationService.stop(id);
        return ResponseEntity.noContent().build();
    }
}
