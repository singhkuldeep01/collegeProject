package com.placement.dto;

import com.placement.model.PracticeTest;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TestDtos {

    public record SubmitAttemptRequest(
            @NotNull @Min(0) Integer score,
            @NotNull @Min(1) Integer maxScore
    ) {}

    public record PracticeTestDto(
            Long id,
            String title,
            PracticeTest.TestCategory category,
            PracticeTest.Difficulty difficulty,
            Integer durationMinutes,
            Integer totalQuestions,
            String description
    ) {}

    public record TestAttemptDto(
            Long id,
            Long testId,
            String testTitle,
            PracticeTest.TestCategory category,
            Integer score,
            Integer maxScore,
            BigDecimal accuracyPercent,
            LocalDateTime attemptedAt
    ) {}
}
