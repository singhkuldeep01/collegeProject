package com.placement.repository;

import com.placement.model.StudentProject;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentProjectRepository extends JpaRepository<StudentProject, Long> {
    List<StudentProject> findByStudentProfileIdOrderByCreatedAtDesc(Long studentProfileId);
}
