package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.NotBlank;

public record LoginDto(@NotBlank String email, @NotBlank String password) {

    // The generated toString would show the password
    @Override
    public String toString() {
        return "LoginDto[email=" + email + "]";
    }
}
