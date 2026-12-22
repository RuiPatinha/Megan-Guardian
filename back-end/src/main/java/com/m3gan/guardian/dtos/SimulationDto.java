package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.NotNull;

public class SimulationDto {

    @NotNull(message = "Destination is mandatory")
    private Integer toZoneId;

    public Integer getToZoneId() {
        return toZoneId;
    }

    public void setToZoneId(Integer toZoneId) {
        this.toZoneId = toZoneId;
    }
}
