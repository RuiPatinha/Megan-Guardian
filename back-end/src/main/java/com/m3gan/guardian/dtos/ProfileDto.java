package com.m3gan.guardian.dtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** The account of the logged-in guardian. The demo flag is only used in responses. */
public record ProfileDto(
        @NotBlank(message = "Name is mandatory")
        @Size(min = 2, max = 80, message = "Name must have between 2 and 80 characters") String name,
        @NotBlank(message = "Email is mandatory") @Email(message = "Email is not valid")
        @Size(max = 254, message = "Email is too long") String email,
        Boolean demo) {
}
