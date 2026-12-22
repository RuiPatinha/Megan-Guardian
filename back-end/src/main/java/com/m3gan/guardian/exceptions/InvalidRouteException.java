package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class InvalidRouteException extends ApiException {

    public InvalidRouteException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }
}
