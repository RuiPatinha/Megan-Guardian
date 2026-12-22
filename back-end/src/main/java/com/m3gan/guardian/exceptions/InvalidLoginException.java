package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class InvalidLoginException extends ApiException {

    public InvalidLoginException() {
        super(HttpStatus.UNAUTHORIZED, "Wrong email or password");
    }
}
