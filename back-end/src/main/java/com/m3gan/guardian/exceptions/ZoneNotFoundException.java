package com.m3gan.guardian.exceptions;

public class ZoneNotFoundException extends Exception {

    public ZoneNotFoundException() {
        super("Zone does not exist");
    }
}
