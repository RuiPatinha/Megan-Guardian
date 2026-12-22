package com.m3gan.guardian.security;

import com.m3gan.guardian.exceptions.TooManyAttemptsException;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class LoginLimiterTest {

    private Instant now = Instant.parse("2026-01-01T10:00:00Z");

    private final LoginLimiter limiter = new LoginLimiter(new Clock() {
        @Override public ZoneId getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return now; }
    });

    @Test
    void theLimitEndsAfterTheWindow() {
        repeat(5, i -> limiter.startLogin("ana@example.com", "a"));
        assertThrows(TooManyAttemptsException.class, () -> limiter.startLogin(" ANA@example.com", "a"));

        now = now.plus(LoginLimiter.WINDOW).minus(Duration.ofSeconds(1));
        assertThrows(TooManyAttemptsException.class, () -> limiter.startLogin("ana@example.com", "a"));

        now = now.plusSeconds(1);
        assertDoesNotThrow(() -> limiter.startLogin("ana@example.com", "a"));
    }

    @Test
    void loginsThatWorkAreNotCounted() {
        repeat(200, i -> {
            limiter.startLogin("ana@example.com", "a");
            limiter.loginWorked("ana@example.com", "a");
        });
    }

    @Test
    void oneAddressCannotTryManyEmails() {
        repeat(30, i -> limiter.startLogin("person" + i + "@example.com", "a"));

        assertThrows(TooManyAttemptsException.class, () -> limiter.startLogin("new@example.com", "a"));
        assertDoesNotThrow(() -> limiter.startLogin("new@example.com", "b"));
    }

    @Test
    void manyAddressesCannotTryOneEmail() {
        repeat(50, i -> limiter.startLogin("ana@example.com", "address" + i));

        assertThrows(TooManyAttemptsException.class, () -> limiter.startLogin("ana@example.com", "new"));
    }

    @Test
    void oneAddressCannotCreateManyAccounts() {
        repeat(10, i -> limiter.startRegistration("a"));

        assertThrows(TooManyAttemptsException.class, () -> limiter.startRegistration("a"));
    }

    private void repeat(int times, java.util.function.IntConsumer action) {
        for (int i = 0; i < times; i++) {
            action.accept(i);
        }
    }
}
