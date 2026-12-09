package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.NotNull;

/**
 * Body of PATCH /api/events/{id}: { "read": true }
 */
public class EventReadDto {

    @NotNull(message = "Read is mandatory")
    private Boolean read;

    public Boolean getRead() {
        return read;
    }

    public void setRead(Boolean read) {
        this.read = read;
    }
}
