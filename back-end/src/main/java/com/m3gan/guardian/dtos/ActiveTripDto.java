package com.m3gan.guardian.dtos;

public class ActiveTripDto {

    private String from;
    private String to;
    private String leftAt;
    private String eta;
    private Integer minutesLeft;
    private Integer progress;

    public String getFrom() {
        return from;
    }

    public void setFrom(String from) {
        this.from = from;
    }

    public String getTo() {
        return to;
    }

    public void setTo(String to) {
        this.to = to;
    }

    public String getLeftAt() {
        return leftAt;
    }

    public void setLeftAt(String leftAt) {
        this.leftAt = leftAt;
    }

    public String getEta() {
        return eta;
    }

    public void setEta(String eta) {
        this.eta = eta;
    }

    public Integer getMinutesLeft() {
        return minutesLeft;
    }

    public void setMinutesLeft(Integer minutesLeft) {
        this.minutesLeft = minutesLeft;
    }

    public Integer getProgress() {
        return progress;
    }

    public void setProgress(Integer progress) {
        this.progress = progress;
    }
}
