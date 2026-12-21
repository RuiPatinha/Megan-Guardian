package com.m3gan.guardian.models;

import jakarta.persistence.*;

import java.util.List;

@Entity
@Table(name = "route_schedules")
public class ScheduleEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "route_schedule_days", joinColumns = @JoinColumn(name = "schedule_id"))
    @OrderColumn(name = "position")
    @Column(name = "day")
    private List<String> days;

    @Column(name = "departure_time")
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
