package com.m3gan.guardian.exceptions;

import org.springframework.http.HttpStatus;

public class TooManyAttemptsException extends ApiException {

    private final long secondsToWait;

    public TooManyAttemptsException(long secondsToWait) {
        super(HttpStatus.TOO_MANY_REQUESTS, "Too many attempts. Try again in " + minutes(secondsToWait));
        this.secondsToWait = secondsToWait;
    }

    public long getSecondsToWait() {
        return secondsToWait;
    }

    private static String minutes(long seconds) {
        long minutes = Math.max(1, (seconds + 59) / 60);
        return minutes == 1 ? "1 minute" : minutes + " minutes";
    }
}
