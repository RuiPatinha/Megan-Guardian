package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.RouteDtoToRoute;
import com.m3gan.guardian.converters.RouteToRouteDto;
import com.m3gan.guardian.dtos.RouteDto;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.InvalidRouteException;
import com.m3gan.guardian.exceptions.RouteNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import com.m3gan.guardian.models.Route;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.security.FamilyAccess;
import com.m3gan.guardian.services.RouteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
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
    public ResponseEntity<List<RouteDto>> list() {
        List<RouteDto> routes = routeService.list(currentGuardian.familyId()).stream()
                .map(routeToRouteDto::convert)
                .toList();
        return new ResponseEntity<>(routes, HttpStatus.OK);
    }

    @GetMapping("/children/{childId}/routes")
    public ResponseEntity<List<RouteDto>> listByChild(@PathVariable("childId") Integer id) {
        try {
            List<RouteDto> routes = routeService.listByChild(id).stream()
                    .map(routeToRouteDto::convert)
                    .toList();
            return new ResponseEntity<>(routes, HttpStatus.OK);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/routes")
    public ResponseEntity<RouteDto> add(@Valid @RequestBody RouteDto routeDto, BindingResult bindingResult) {
        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        if (!familyAccess.ownsChild(routeDto.getChildId())) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

        try {
            Route saved = routeService.add(routeDtoToRoute.convert(routeDto));
            return new ResponseEntity<>(routeToRouteDto.convert(saved), HttpStatus.CREATED);

        } catch (ChildNotFoundException | ZoneNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);

        } catch (InvalidRouteException e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/routes/{routeId}")
    public ResponseEntity<RouteDto> update(@PathVariable Integer routeId,
                                           @Valid @RequestBody RouteDto routeDto,
                                           BindingResult bindingResult) {
        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        if (!familyAccess.ownsChild(routeDto.getChildId())) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

        try {
            Route updated = routeService.update(routeId, routeDtoToRoute.convert(routeDto));
            return new ResponseEntity<>(routeToRouteDto.convert(updated), HttpStatus.OK);

        } catch (RouteNotFoundException | ChildNotFoundException | ZoneNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);

        } catch (InvalidRouteException e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @DeleteMapping("/routes/{routeId}")
    public ResponseEntity<Void> delete(@PathVariable Integer routeId) {
        try {
            routeService.delete(routeId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);

        } catch (RouteNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}
