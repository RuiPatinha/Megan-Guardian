package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

/** An error that the client can understand. ErrorHandler turns it into the response. */
public abstract class ApiException extends RuntimeException {

    private final HttpStatus status;

    protected ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
