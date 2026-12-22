package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class ChildNotFoundException extends ApiException {

    public ChildNotFoundException() {
        super(HttpStatus.NOT_FOUND, "Child not found");
    }
}
