package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class EventNotFoundException extends ApiException {

    public EventNotFoundException() {
        super(HttpStatus.NOT_FOUND, "Event not found");
    }
}
