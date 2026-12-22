package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class ZoneNotFoundException extends ApiException {

    public ZoneNotFoundException() {
        super(HttpStatus.NOT_FOUND, "Zone not found");
    }
}
