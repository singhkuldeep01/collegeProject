package com.placement.repository;

import com.placement.model.StudentCertification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentCertificationRepository extends JpaRepository<StudentCertification, Long> {
    List<StudentCertification> findByStudentProfileId(Long studentProfileId);
}
