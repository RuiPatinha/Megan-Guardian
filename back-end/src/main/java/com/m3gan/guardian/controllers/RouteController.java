package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.RouteDtoToRoute;
import com.m3gan.guardian.converters.RouteToRouteDto;
import com.m3gan.guardian.dtos.RouteDto;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.security.FamilyAccess;
import com.m3gan.guardian.services.RouteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class RouteController {

    private final RouteService routeService;
    private final RouteToRouteDto routeToRouteDto;
    private final RouteDtoToRoute routeDtoToRoute;
    private final CurrentGuardian currentGuardian;
    private final FamilyAccess familyAccess;

    public RouteController(RouteService routeService, RouteToRouteDto routeToRouteDto,
                           RouteDtoToRoute routeDtoToRoute, CurrentGuardian currentGuardian,
                           FamilyAccess familyAccess) {
        this.routeService = routeService;
        this.routeToRouteDto = routeToRouteDto;
        this.routeDtoToRoute = routeDtoToRoute;
        this.currentGuardian = currentGuardian;
        this.familyAccess = familyAccess;
    }

    @GetMapping("/routes")
    public List<RouteDto> list() {
        return routeService.list(currentGuardian.familyId()).stream()
                .map(routeToRouteDto::convert)
                .toList();
    }

    @GetMapping("/children/{childId}/routes")
    public List<RouteDto> listByChild(@PathVariable("childId") Integer id) {
        return routeService.listByChild(id).stream()
                .map(routeToRouteDto::convert)
                .toList();
    }

    @PostMapping("/routes")
    public ResponseEntity<RouteDto> add(@Valid @RequestBody RouteDto routeDto) {
        checkChild(routeDto);
        Route saved = routeService.add(routeDtoToRoute.convert(routeDto));
        return new ResponseEntity<>(routeToRouteDto.convert(saved), HttpStatus.CREATED);
    }

    @PutMapping("/routes/{routeId}")
    public RouteDto update(@PathVariable Integer routeId, @Valid @RequestBody RouteDto routeDto) {
        checkChild(routeDto);
        return routeToRouteDto.convert(routeService.update(routeId, routeDtoToRoute.convert(routeDto)));
    }

    @DeleteMapping("/routes/{routeId}")
    public ResponseEntity<Void> delete(@PathVariable Integer routeId) {
        routeService.delete(routeId);
        return ResponseEntity.noContent().build();
    }

    // The child comes in the body, so FamilyAccessInterceptor does not see it
    private void checkChild(RouteDto routeDto) {
        if (!familyAccess.ownsChild(routeDto.getChildId())) {
            throw new ChildNotFoundException();
        }
    }
}
