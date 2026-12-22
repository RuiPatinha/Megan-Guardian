package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class InvalidSimulationException extends ApiException {

    public InvalidSimulationException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }
}
