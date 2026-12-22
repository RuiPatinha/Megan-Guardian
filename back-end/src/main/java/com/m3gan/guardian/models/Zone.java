package com.m3gan.guardian.models;

import jakarta.persistence.*;

import java.util.LinkedHashSet;
import java.util.Set;

// A zone is shared: it keeps the ids of the children assigned to it
@Entity
@Table(name = "zones")
public class Zone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer familyId;
    private String name;
    private double lat;
    private double lng;
    private double radius; // meters

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "zone_children", joinColumns = @JoinColumn(name = "zone_id"))
    @Column(name = "child_id")
    private Set<Integer> childIds = new LinkedHashSet<>();

    public Integer getFamilyId() {
        return familyId;
    }

    public void setFamilyId(Integer familyId) {
        this.familyId = familyId;
    }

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
