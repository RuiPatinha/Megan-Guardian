package com.m3gan.guardian.exceptions;

public class ChildNotFoundException extends Exception {

    public ChildNotFoundException() {
        super("Child does not exist");
    }
}