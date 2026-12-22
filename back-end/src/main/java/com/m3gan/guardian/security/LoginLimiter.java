package com.m3gan.guardian.security;

import com.m3gan.guardian.exceptions.TooManyAttemptsException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Stops someone from trying passwords without end. Kept in memory, so a restart clears it.
 * Attempts are counted before the password is checked, so many at the same time do not pass.
 */
@Component
public class LoginLimiter {

    static final Duration WINDOW = Duration.ofMinutes(15);

    static final int SAME_EMAIL_AND_ADDRESS = 5;
    // Several people can share an address, for example at a school
    static final int SAME_ADDRESS = 30;
    // High, because someone could use it to keep the real owner out
    static final int SAME_EMAIL = 50;
    static final int REGISTRATIONS = 10;

    private final Map<String, Attempts> attempts = new HashMap<>();
    private final Clock clock;

    private record Attempts(int count, Instant end) {
    }

    @Autowired
    public LoginLimiter() {
        this(Clock.systemUTC());
    }

    LoginLimiter(Clock clock) {
        this.clock = clock;
    }

    public synchronized void startLogin(String email, String address) {
        count(loginLimits(email, address));
    }

    /** A login that worked is not an attempt to guess a password. */
    public synchronized void loginWorked(String email, String address) {
        attempts.remove(pairKey(email, address));
        loginLimits(email, address).keySet().forEach(key ->
                attempts.computeIfPresent(key, (k, old) -> new Attempts(old.count() - 1, old.end())));
    }

    public synchronized void startRegistration(String address) {
        count(Map.of("register " + address, REGISTRATIONS));
    }

    private void count(Map<String, Integer> limits) {
        Instant now = clock.instant();
        attempts.values().removeIf(old -> !old.end().isAfter(now));

        limits.forEach((key, limit) -> {
            Attempts old = attempts.get(key);
            if (old != null && old.count() >= limit) {
                throw new TooManyAttemptsException(Math.max(1, Duration.between(now, old.end()).toSeconds()));
            }
        });
        limits.keySet().forEach(key -> attempts.merge(key, new Attempts(1, now.plus(WINDOW)),
                (old, first) -> new Attempts(old.count() + 1, old.end())));
    }

    private Map<String, Integer> loginLimits(String email, String address) {
        Map<String, Integer> limits = new LinkedHashMap<>();
        limits.put(pairKey(email, address), SAME_EMAIL_AND_ADDRESS);
        limits.put("address " + address, SAME_ADDRESS);
        limits.put("email " + normalize(email), SAME_EMAIL);
        return limits;
    }

    private String pairKey(String email, String address) {
        return "login " + address + " " + normalize(email);
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
