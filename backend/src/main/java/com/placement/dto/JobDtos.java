package com.placement.dto;

import com.placement.model.Application;
import com.placement.model.Job;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class JobDtos {

    public record CreateCompanyRequest(
            @NotBlank(message = "Company name is required")
            String name,
            String industry,
            String location,
            String website,
            String description
    ) {}

    public record CreateJobRequest(
            @NotNull(message = "Company ID is required")
            Long companyId,
            @NotBlank(message = "Job title is required")
            String title,
            Job.JobType jobType,
            String packageLpa,
            String location,
            BigDecimal minCgpa,
            Integer maxBacklogs,
            @NotBlank(message = "Allowed branches required")
            String allowedBranches,
            @NotBlank(message = "Required skills required")
            String requiredSkills,
            LocalDate applicationDeadline,
            String description
    ) {}

    public record JobMatchResponse(
            Long id,
            Long companyId,
            String companyName,
            String companyIndustry,
            String title,
            Job.JobType jobType,
            String packageLpa,
            String location,
            BigDecimal minCgpa,
            Integer maxBacklogs,
            List<String> allowedBranches,
            List<String> requiredSkills,
            LocalDate applicationDeadline,
            String description,
            Job.JobStatus status,
            boolean eligible,
            List<String> eligibilityReasons,
            double skillMatchPercent,
            List<String> matchedSkills,
            List<String> missingSkills,
            boolean alreadyApplied,
            Application.ApplicationStatus applicationStatus
    ) {}

    public record ApplicationSummary(
            Long id,
            Long jobId,
            String jobTitle,
            String companyName,
            String packageLpa,
            Application.ApplicationStatus status,
            boolean eligibleAtApply,
            BigDecimal skillMatchPercent,
            LocalDateTime appliedAt
    ) {}
}
