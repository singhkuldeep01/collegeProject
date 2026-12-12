package com.placement.service;

import com.placement.dto.TestDtos;
import com.placement.exception.ApiException;
import com.placement.model.PracticeTest;
import com.placement.model.StudentProfile;
import com.placement.model.TestAttempt;
import com.placement.model.User;
import com.placement.repository.PracticeTestRepository;
import com.placement.repository.StudentProfileRepository;
import com.placement.repository.TestAttemptRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class TestService {

    private final PracticeTestRepository testRepository;
    private final TestAttemptRepository attemptRepository;
    private final StudentProfileRepository profileRepository;

    public TestService(
            PracticeTestRepository testRepository,
            TestAttemptRepository attemptRepository,
            StudentProfileRepository profileRepository) {
        this.testRepository = testRepository;
        this.attemptRepository = attemptRepository;
        this.profileRepository = profileRepository;
    }

    public List<TestDtos.PracticeTestDto> listTests() {
        return testRepository.findAll().stream()
                .map(t -> new TestDtos.PracticeTestDto(
                        t.getId(),
                        t.getTitle(),
                        t.getCategory(),
                        t.getDifficulty(),
                        t.getDurationMinutes(),
                        t.getTotalQuestions(),
                        t.getDescription()
                ))
                .toList();
    }

    @Transactional
    public TestDtos.TestAttemptDto submitAttempt(User user, Long testId, TestDtos.SubmitAttemptRequest req) {
        if (req.score() > req.maxScore()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Score cannot exceed maxScore.");
        }
        StudentProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found."));
        PracticeTest test = testRepository.findById(testId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Practice test not found."));

        BigDecimal accuracy = BigDecimal.valueOf(req.score() * 100.0 / req.maxScore())
                .setScale(2, RoundingMode.HALF_UP);

        TestAttempt attempt = new TestAttempt();
        attempt.setStudentProfile(profile);
        attempt.setTest(test);
        attempt.setScore(req.score());
        attempt.setMaxScore(req.maxScore());
        attempt.setAccuracyPercent(accuracy);
        attempt = attemptRepository.save(attempt);

        return toDto(attempt);
    }

    public List<TestDtos.TestAttemptDto> listAttempts(User user) {
        StudentProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found."));
        return attemptRepository.findByStudentProfileIdOrderByAttemptedAtDesc(profile.getId())
                .stream().map(this::toDto).toList();
    }

    private TestDtos.TestAttemptDto toDto(TestAttempt a) {
        return new TestDtos.TestAttemptDto(
                a.getId(),
                a.getTest().getId(),
                a.getTest().getTitle(),
                a.getTest().getCategory(),
                a.getScore(),
                a.getMaxScore(),
                a.getAccuracyPercent(),
                a.getAttemptedAt()
        );
    }
}
