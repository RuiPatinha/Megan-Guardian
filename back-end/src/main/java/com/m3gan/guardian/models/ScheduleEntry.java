package com.m3gan.guardian.models;

import java.util.List;

public class ScheduleEntry {

    private List<String> days;
    private String time;

    public List<String> getDays() {
        return days;
    }

    public void setDays(List<String> days) {
        this.days = days;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }
}
