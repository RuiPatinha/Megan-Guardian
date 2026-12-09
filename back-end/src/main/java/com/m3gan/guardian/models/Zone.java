package com.m3gan.guardian.models;

import java.util.LinkedHashSet;
import java.util.Set;

// A zone is shared: it keeps the ids of the children assigned to it
public class Zone {

    private Integer id;
    private String name;
    private double lat;
    private double lng;
    private double radius; // meters
    private final Set<Integer> childIds = new LinkedHashSet<>();

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public double getLat() {
        return lat;
    }

    public void setLat(double lat) {
        this.lat = lat;
    }

    public double getLng() {
        return lng;
    }

    public void setLng(double lng) {
        this.lng = lng;
    }

    public double getRadius() {
        return radius;
    }

    public void setRadius(double radius) {
        this.radius = radius;
    }

    public Set<Integer> getChildIds() {
        return childIds;
    }
}
