package com.m3gan.guardian;

import org.springframework.boot.SpringApplication;

/** The application with a temporary database, for the browser tests: ./mvnw spring-boot:test-run */
public class TestGuardianApplication {

    public static void main(String[] args) {
        SpringApplication.from(GuardianApplication::main).with(TestDatabase.class).run(args);
    }
}
