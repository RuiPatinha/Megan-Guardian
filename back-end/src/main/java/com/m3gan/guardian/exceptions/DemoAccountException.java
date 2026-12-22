package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class DemoAccountException extends ApiException {

    public DemoAccountException() {
        super(HttpStatus.FORBIDDEN, "The demo account is shared, so its profile cannot be changed");
    }
}
