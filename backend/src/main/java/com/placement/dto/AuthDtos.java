package com.placement.dto;

import com.placement.model.User;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 6, message = "Password must be at least 6 characters")
            String password,

            String role,
            String rollNumber,
            String phone,
            String degree,
            String branch,
            Integer graduationYear,
            BigDecimal cgpa,
            Integer activeBacklogs,
            String skills
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record UserSummary(
            Long id,
            String fullName,
            String email,
            User.Role role
    ) {}

    public record AuthResponse(
            String token,
            UserSummary user
    ) {}
}
