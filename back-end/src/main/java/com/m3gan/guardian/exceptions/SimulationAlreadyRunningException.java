package com.m3gan.guardian.exceptions;

public class SimulationAlreadyRunningException extends Exception {

    public SimulationAlreadyRunningException() {
        super("A simulation is already running for this child");
    }
}
