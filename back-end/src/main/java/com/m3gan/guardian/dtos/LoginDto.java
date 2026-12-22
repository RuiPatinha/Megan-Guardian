package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginDto(
        @NotBlank(message = "Email is mandatory") @Size(max = 254, message = "Email is too long") String email,
        @NotBlank(message = "Password is mandatory") String password) {

    // The generated toString would show the password
    @Override
    public String toString() {
        return "LoginDto[email=" + email + "]";
    }
}
