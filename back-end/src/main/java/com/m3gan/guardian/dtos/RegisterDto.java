package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.nio.charset.StandardCharsets;

public record RegisterDto(
        @NotBlank @Size(min = 2, max = 80) String name,
        @NotBlank @Email @Size(max = 254) String email,
        @NotNull @Size(min = 8) String password) {

    // BCrypt accepts 72 bytes at most, and accented letters use more than one
    @AssertTrue
    public boolean isPasswordShortEnough() {
        return password == null || password.getBytes(StandardCharsets.UTF_8).length <= 72;
    }

    // The generated toString would show the password
    @Override
    public String toString() {
        return "RegisterDto[email=" + email + "]";
    }
}
