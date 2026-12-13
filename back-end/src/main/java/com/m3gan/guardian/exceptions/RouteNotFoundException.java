package com.m3gan.guardian.exceptions;

public class RouteNotFoundException extends Exception {

    public RouteNotFoundException() {
        super("Route does not exist");
    }
}
