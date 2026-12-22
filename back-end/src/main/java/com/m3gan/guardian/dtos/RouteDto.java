package com.m3gan.guardian.dtos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.util.List;

public class RouteDto {

    private Integer id;

    @NotNull(message = "Child is mandatory")
    private Integer childId;

    @NotNull(message = "Departure is mandatory")
    private Integer fromZoneId;

    @NotNull(message = "Destination is mandatory")
    private Integer toZoneId;

    @Positive(message = "Expected minutes must be greater than 0")
    private int expectedMinutes;

    @PositiveOrZero(message = "Late after must be 0 or more")
    private int lateAfter;

    public List<ScheduleEntryDto> getSchedule() {
        return schedule;
    }

    public void setSchedule(List<ScheduleEntryDto> schedule) {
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

    @NotEmpty(message = "Schedule is mandatory")
    @Valid
    private List<ScheduleEntryDto> schedule;

}
