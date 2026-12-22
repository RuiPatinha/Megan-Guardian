package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class SimulationAlreadyRunningException extends ApiException {

    public SimulationAlreadyRunningException() {
        super(HttpStatus.CONFLICT, "A simulation is already running for this child");
    }
}
