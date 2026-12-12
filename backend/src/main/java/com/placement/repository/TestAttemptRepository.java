package com.placement.repository;

import com.placement.model.TestAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestAttemptRepository extends JpaRepository<TestAttempt, Long> {
    List<TestAttempt> findByStudentProfileIdOrderByAttemptedAtDesc(Long studentProfileId);
}
