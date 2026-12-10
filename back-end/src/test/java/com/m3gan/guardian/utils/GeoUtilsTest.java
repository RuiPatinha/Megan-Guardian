package com.m3gan.guardian.utils;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GeoUtilsTest {

    @Test
    void distanceBetweenHomeAndSchool() {
        double distance = GeoUtils.distanceInMeters(38.7139, -9.1334, 38.7223, -9.1393);

        assertEquals(1065, distance, 20);
    }

    @Test
    void samePointIsZero() {
        assertEquals(0, GeoUtils.distanceInMeters(38.7139, -9.1334, 38.7139, -9.1334), 0.001);
    }
}