package com.placement.service;

import com.placement.model.Job;
import com.placement.model.StudentProfile;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

@Service
public class EligibilityAndMatchingService {

    public record EvaluationResult(
            boolean eligible,
            List<String> eligibilityReasons,
            double skillMatchPercent,
            List<String> matchedSkills,
            List<String> missingSkills
    ) {}

    public EvaluationResult evaluate(StudentProfile student, Job job) {
        List<String> reasons = new ArrayList<>();

        if (student == null) {
            reasons.add("Complete your student profile to verify academic eligibility.");
        } else {
            BigDecimal cgpa = student.getCgpa() != null ? student.getCgpa() : BigDecimal.ZERO;
            if (cgpa.compareTo(job.getMinCgpa()) < 0) {
                reasons.add(String.format("Minimum CGPA %.2f required (yours: %.2f)", job.getMinCgpa(), cgpa));
            }

            int backlogs = student.getActiveBacklogs() != null ? student.getActiveBacklogs() : 0;
            if (backlogs > job.getMaxBacklogs()) {
                reasons.add(String.format("Max %d active backlog(s) allowed (yours: %d)", job.getMaxBacklogs(), backlogs));
            }

            List<String> allowedBranches = splitCsv(job.getAllowedBranches());
            boolean branchOk = allowedBranches.stream().anyMatch(b -> b.equalsIgnoreCase("ALL"))
                    || (student.getBranch() != null && allowedBranches.stream()
                    .anyMatch(b -> b.equalsIgnoreCase(student.getBranch().trim())));
            if (!branchOk) {
                reasons.add(String.format("Restricted to branches: %s (yours: %s)",
                        String.join(", ", allowedBranches), student.getBranch()));
            }
        }

        List<String> requiredSkills = splitCsv(job.getRequiredSkills());
        Set<String> studentSkillsLower = new HashSet<>();
        if (student != null) {
            for (String s : splitCsv(student.getSkills())) {
                studentSkillsLower.add(s.toLowerCase());
            }
        }

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        for (String req : requiredSkills) {
            if (studentSkillsLower.contains(req.toLowerCase())) {
                matched.add(req);
            } else {
                missing.add(req);
            }
        }

        double matchPercent = requiredSkills.isEmpty()
                ? 100.0
                : Math.round((matched.size() * 1000.0) / requiredSkills.size()) / 10.0;

        return new EvaluationResult(reasons.isEmpty(), reasons, matchPercent, matched, missing);
    }

    public List<String> splitCsv(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
    }
}
