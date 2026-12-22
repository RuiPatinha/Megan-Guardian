package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** The account of the logged-in guardian. The demo flag is only used in responses. */
public record ProfileDto(
        @NotBlank @Size(min = 2, max = 80) String name,
        @NotBlank @Email @Size(max = 254) String email,
        Boolean demo) {
}
