package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public class ScheduleEntryDto {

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

    @NotEmpty
    private List<@Pattern(regexp = "MON|TUE|WED|THU|FRI|SAT|SUN") String> days;

    @NotNull
    @Pattern(regexp = "([01]\\d|2[0-3]):[0-5]\\d")
    private String time;
}
