package com.m3gan.guardian.models;

import jakarta.persistence.*;

import com.m3gan.guardian.enums.ChildStatus;

import java.time.Instant;

@Entity
@Table(name = "children")
public class Child {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer familyId;
    private String name;
    private Integer age;
    private String avatarId;
    private Double lat;
    private Double lng;
    private Instant updatedAt;
    private Instant lastSosAt;

    // Not stored: it depends on the position and on the zones
    @Transient
    private String location = "Unknown";

    @Enumerated(EnumType.STRING)
    private ChildStatus status = ChildStatus.SAFE;

    public ChildStatus getStatus() {
        return status;
    }

    public void setStatus(ChildStatus status) {
        this.status = status;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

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

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getAvatarId() {
        return avatarId;
    }

    public void setAvatarId(String avatarId) {
        this.avatarId = avatarId;
    }

    public Double getLat() {
        return lat;
    }

    public void setLat(Double lat) {
        this.lat = lat;
    }

    public Double getLng() {
        return lng;
    }

    public void setLng(Double lng) {
        this.lng = lng;
    }

    public Instant getLastSosAt() {
        return lastSosAt;
    }

    public void setLastSosAt(Instant lastSosAt) {
        this.lastSosAt = lastSosAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}