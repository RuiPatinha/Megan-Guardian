package com.m3gan.guardian.exceptions;

public class EventNotFoundException extends Exception {

    public EventNotFoundException() {
        super("Event does not exist");
    }
}
