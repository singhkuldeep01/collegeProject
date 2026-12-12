package com.placement.dto;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ProfileDtos {

    public record UpdateProfileRequest(
            String fullName,
            String rollNumber,
            String phone,
            String degree,
            String branch,
            Integer graduationYear,
            BigDecimal cgpa,
            BigDecimal tenthPercentage,
            BigDecimal twelfthPercentage,
            Integer activeBacklogs,
            String skills,
            String resumeUrl,
            String linkedinUrl,
            String githubUrl,
            String bio
    ) {}

    public record ProjectRequest(
            @NotBlank(message = "Project title is required")
            String title,
            String techStack,
            String description,
            String projectUrl
    ) {}

    public record ProjectDto(
            Long id,
            String title,
            String techStack,
            String description,
            String projectUrl
    ) {}

    public record CertificationRequest(
            @NotBlank(message = "Certification name is required")
            String name,
            @NotBlank(message = "Issuer is required")
            String issuer,
            LocalDate issueDate,
            String credentialUrl
    ) {}

    public record CertificationDto(
            Long id,
            String name,
            String issuer,
            LocalDate issueDate,
            String credentialUrl
    ) {}

    public record StudentProfileResponse(
            Long profileId,
            Long userId,
            String fullName,
            String email,
            String rollNumber,
            String phone,
            String degree,
            String branch,
            Integer graduationYear,
            BigDecimal cgpa,
            BigDecimal tenthPercentage,
            BigDecimal twelfthPercentage,
            Integer activeBacklogs,
            List<String> skills,
            String resumeUrl,
            String linkedinUrl,
            String githubUrl,
            String bio,
            int completenessPercent,
            List<ProjectDto> projects,
            List<CertificationDto> certifications
    ) {}
}
