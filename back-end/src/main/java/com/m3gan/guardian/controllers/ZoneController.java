package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.ZoneDtoToZone;
import com.m3gan.guardian.converters.ZoneToZoneDto;
import com.m3gan.guardian.dtos.ZoneDto;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import com.m3gan.guardian.models.Zone;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.services.ZoneService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponents;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;

// Full paths on every mapping, so GET /api/children/{childId}/zones can live here
// without touching ChildController
@RestController
public class ZoneController {

    private final ZoneService zoneService;
    private final ZoneToZoneDto zoneToZoneDto;
    private final ZoneDtoToZone zoneDtoToZone;
    private final CurrentGuardian currentGuardian;

    public ZoneController(ZoneService zoneService, ZoneToZoneDto zoneToZoneDto, ZoneDtoToZone zoneDtoToZone,
                          CurrentGuardian currentGuardian) {
        this.zoneService = zoneService;
        this.zoneToZoneDto = zoneToZoneDto;
        this.zoneDtoToZone = zoneDtoToZone;
        this.currentGuardian = currentGuardian;
    }

    @GetMapping("/api/zones")
    public List<ZoneDto> list() {
        return zoneToZoneDto.convert(zoneService.list(currentGuardian.familyId()));
    }

    @GetMapping("/api/children/{childId}/zones")
    public ResponseEntity<List<ZoneDto>> listByChild(@PathVariable("childId") Integer id) {
        try {
            List<Zone> zones = zoneService.listByChild(id);
            return new ResponseEntity<>(zoneToZoneDto.convert(zones), HttpStatus.OK);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/api/zones")
    public ResponseEntity<ZoneDto> add(@Valid @RequestBody ZoneDto zoneDto,
                                       BindingResult bindingResult,
                                       UriComponentsBuilder uriComponentsBuilder) {

        if (bindingResult.hasErrors() || zoneDto.getId() != null) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        Zone zone = zoneDtoToZone.convert(zoneDto);
        zone.setFamilyId(currentGuardian.familyId());
        Zone saved = zoneService.add(zone);

        UriComponents uriComponents = uriComponentsBuilder.path("/api/zones/" + saved.getId()).build();
        HttpHeaders headers = new HttpHeaders();
        headers.setLocation(uriComponents.toUri());

        return new ResponseEntity<>(zoneToZoneDto.convert(saved), headers, HttpStatus.CREATED);
    }

    @PutMapping("/api/zones/{zoneId}")
    public ResponseEntity<ZoneDto> update(@PathVariable Integer zoneId,
                                          @Valid @RequestBody ZoneDto zoneDto,
                                          BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            Zone updated = zoneService.update(zoneId, zoneDtoToZone.convert(zoneDto));
            return new ResponseEntity<>(zoneToZoneDto.convert(updated), HttpStatus.OK);

        } catch (ZoneNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/api/zones/{zoneId}")
    public ResponseEntity<Void> delete(@PathVariable Integer zoneId) {
        try {
            zoneService.delete(zoneId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);

        } catch (ZoneNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/api/zones/{zoneId}/children/{childId}")
    public ResponseEntity<Void> assignChild(@PathVariable Integer zoneId, @PathVariable Integer childId) {
        try {
            zoneService.assignChild(zoneId, childId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);

        } catch (ZoneNotFoundException | ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/api/zones/{zoneId}/children/{childId}")
    public ResponseEntity<Void> removeChild(@PathVariable Integer zoneId, @PathVariable Integer childId) {
        try {
            zoneService.removeChild(zoneId, childId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);

        } catch (ZoneNotFoundException | ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}
