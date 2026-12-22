package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class RouteNotFoundException extends ApiException {

    public RouteNotFoundException() {
        super(HttpStatus.NOT_FOUND, "Route not found");
    }
}
