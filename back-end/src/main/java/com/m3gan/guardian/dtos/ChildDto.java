package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class ChildDto {

    private Integer id;

    @NotBlank(message = "Name is mandatory")
    @Size(min = 2, max = 64, message = "Name must have between 2 and 64 characters")
    private String name;

    @Min(value = 0, message = "Age must be at least 0")
    @Max(value = 17, message = "Age must be at most 17")
    private Integer age;

    @Pattern(regexp = "initial|footballer|astronaut|robot|ballerina|princess|artist", message = "Invalid avatar")
    private String avatarId;
    private String location;
    private String status;
    private Double lat;
    private Double lng;
    private Instant updatedAt;
    private Instant lastSosAt;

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

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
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