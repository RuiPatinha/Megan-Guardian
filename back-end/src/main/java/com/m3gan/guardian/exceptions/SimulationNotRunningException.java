package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class SimulationNotRunningException extends ApiException {

    public SimulationNotRunningException() {
        super(HttpStatus.NOT_FOUND, "No simulation is running for this child");
    }
}
