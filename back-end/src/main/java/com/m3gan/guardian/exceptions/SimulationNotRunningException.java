package com.m3gan.guardian.exceptions;

public class SimulationNotRunningException extends Exception {

    public SimulationNotRunningException() {
        super("No simulation is running for this child");
    }
}
