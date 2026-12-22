package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.nio.charset.StandardCharsets;

public record RegisterDto(
        @NotBlank(message = "Name is mandatory")
        @Size(min = 2, max = 80, message = "Name must have between 2 and 80 characters") String name,
        @NotBlank(message = "Email is mandatory") @Email(message = "Email is not valid")
        @Size(max = 254, message = "Email is too long") String email,
        @NotNull(message = "Password is mandatory")
        @Size(min = 8, message = "Password must have at least 8 characters") String password) {

    // BCrypt accepts 72 bytes at most, and accented letters use more than one
    @AssertTrue(message = "Password is too long")
    public boolean isPasswordShortEnough() {
        return password == null || password.getBytes(StandardCharsets.UTF_8).length <= 72;
    }

    // The generated toString would show the password
    @Override
    public String toString() {
        return "RegisterDto[email=" + email + "]";
    }
}
