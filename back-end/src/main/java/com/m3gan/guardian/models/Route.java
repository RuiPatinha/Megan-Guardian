package com.m3gan.guardian.models;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "routes")
public class Route {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private Integer childId;
    private Integer fromZoneId;
    private Integer toZoneId;
    private int expectedMinutes;
    private int lateAfter;

    public List<ScheduleEntry> getSchedule() {
        return schedule;
    }

    public void setSchedule(List<ScheduleEntry> schedule) {
        this.schedule = schedule;
    }

    public int getLateAfter() {
        return lateAfter;
    }

    public void setLateAfter(int lateAfter) {
        this.lateAfter = lateAfter;
    }

    public int getExpectedMinutes() {
        return expectedMinutes;
    }

    public void setExpectedMinutes(int expectedMinutes) {
        this.expectedMinutes = expectedMinutes;
    }

    public Integer getToZoneId() {
        return toZoneId;
    }

    public void setToZoneId(Integer toZoneId) {
        this.toZoneId = toZoneId;
    }

    public Integer getFromZoneId() {
        return fromZoneId;
    }

    public void setFromZoneId(Integer fromZoneId) {
        this.fromZoneId = fromZoneId;
    }

    public Integer getChildId() {
        return childId;
    }

    public void setChildId(Integer childId) {
        this.childId = childId;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "route_id", nullable = false)
    @OrderColumn(name = "position", nullable = false)
    private List<ScheduleEntry> schedule = new ArrayList<>();
}
