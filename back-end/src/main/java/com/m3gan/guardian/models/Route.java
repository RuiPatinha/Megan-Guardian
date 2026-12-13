package com.m3gan.guardian.models;

import java.util.ArrayList;
import java.util.List;

public class Route {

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

    private List<ScheduleEntry> schedule = new ArrayList<>();
}
