package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.ZoneDtoToZone;
import com.m3gan.guardian.converters.ZoneToZoneDto;
import com.m3gan.guardian.dtos.ZoneDto;
import com.m3gan.guardian.exceptions.InvalidRequestException;
import com.m3gan.guardian.models.Zone;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.services.ZoneService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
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
    public List<ZoneDto> listByChild(@PathVariable("childId") Integer id) {
        return zoneToZoneDto.convert(zoneService.listByChild(id));
    }

    @PostMapping("/api/zones")
    public ResponseEntity<ZoneDto> add(@Valid @RequestBody ZoneDto zoneDto,
                                       UriComponentsBuilder uriComponentsBuilder) {
        if (zoneDto.getId() != null) {
            throw new InvalidRequestException("The id is chosen by the server");
        }

        Zone zone = zoneDtoToZone.convert(zoneDto);
        zone.setFamilyId(currentGuardian.familyId());
        Zone saved = zoneService.add(zone);

        return ResponseEntity
                .created(uriComponentsBuilder.path("/api/zones/" + saved.getId()).build().toUri())
                .body(zoneToZoneDto.convert(saved));
    }

    @PutMapping("/api/zones/{zoneId}")
    public ZoneDto update(@PathVariable Integer zoneId, @Valid @RequestBody ZoneDto zoneDto) {
        return zoneToZoneDto.convert(zoneService.update(zoneId, zoneDtoToZone.convert(zoneDto)));
    }

    @DeleteMapping("/api/zones/{zoneId}")
    public ResponseEntity<Void> delete(@PathVariable Integer zoneId) {
        zoneService.delete(zoneId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/zones/{zoneId}/children/{childId}")
    public ResponseEntity<Void> assignChild(@PathVariable Integer zoneId, @PathVariable Integer childId) {
        zoneService.assignChild(zoneId, childId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/api/zones/{zoneId}/children/{childId}")
    public ResponseEntity<Void> removeChild(@PathVariable Integer zoneId, @PathVariable Integer childId) {
        zoneService.removeChild(zoneId, childId);
        return ResponseEntity.noContent().build();
    }
}
