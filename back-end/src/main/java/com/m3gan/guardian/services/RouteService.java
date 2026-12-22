package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.InvalidRouteException;
import com.m3gan.guardian.exceptions.RouteNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import com.m3gan.guardian.models.Route;

import java.util.List;

public interface RouteService {

    List<Route> list(Integer familyId);

    List<Route> listByChild(Integer childId) throws ChildNotFoundException;

    Route add(Route route) throws ChildNotFoundException, ZoneNotFoundException, InvalidRouteException;

    Route update(Integer id, Route route) throws RouteNotFoundException, ChildNotFoundException,
            ZoneNotFoundException, InvalidRouteException;

    void delete(Integer id) throws RouteNotFoundException;
}
