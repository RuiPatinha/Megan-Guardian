package com.m3gan.guardian.utils;

/**
 * Measures the distance in meters between two points on the map.
 * It knows nothing about children or zones, it only measures.
 *
 * A child is inside a zone when the distance to the zone center is not greater than its radius.
 * The geofencing compares the previous and the new position to create ARRIVED and LEFT events,
 * and the simulator uses it to know when a child reached the destination.
 *
 * lat and lng are degrees on a sphere, not meters on a flat map, so a plain subtraction does not work.
 */
public class GeoUtils {

    private static final double EARTH_RADIUS_METERS = 6_371_000;

    private GeoUtils() {
    }

    public static double distanceInMeters(double lat1, double lng1, double lat2, double lng2) {
        double latDistance = Math.toRadians(lat2 - lat1);
        double lngDistance = Math.toRadians(lng2 - lng1);

        double a = Math.pow(Math.sin(latDistance / 2), 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.pow(Math.sin(lngDistance / 2), 2);

        return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(a));
    }
}