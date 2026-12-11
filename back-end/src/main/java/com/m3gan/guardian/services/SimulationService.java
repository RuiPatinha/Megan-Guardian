package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.*;

public interface SimulationService {

    void start(Integer childId, Integer zoneId) throws ChildNotFoundException, ZoneNotFoundException,
            InvalidSimulationException, SimulationAlreadyRunningException;

    void stop(Integer childId) throws SimulationNotRunningException;
}
