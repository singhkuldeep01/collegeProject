package com.placement.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "applications", uniqueConstraints = {
    @UniqueConstraint(name = "uk_student_job", columnNames = {"student_profile_id", "job_id"})
})
public class Application {

    public enum ApplicationStatus {
        APPLIED, SHORTLISTED, INTERVIEW, SELECTED, REJECTED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "student_profile_id", nullable = false)
    private StudentProfile studentProfile;

    @ManyToOne(optional = false)
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    @Column(name = "eligibility_snapshot", nullable = false)
    private boolean eligibilitySnapshot = true;

    @Column(name = "skill_match_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal skillMatchPercent = BigDecimal.ZERO;

    @Column(name = "applied_at", updatable = false)
    private LocalDateTime appliedAt;

    @PrePersist
    protected void onCreate() {
        appliedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public StudentProfile getStudentProfile() { return studentProfile; }
    public void setStudentProfile(StudentProfile studentProfile) { this.studentProfile = studentProfile; }

    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }

    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }

    public boolean isEligibilitySnapshot() { return eligibilitySnapshot; }
    public void setEligibilitySnapshot(boolean eligibilitySnapshot) { this.eligibilitySnapshot = eligibilitySnapshot; }

    public BigDecimal getSkillMatchPercent() { return skillMatchPercent; }
    public void setSkillMatchPercent(BigDecimal skillMatchPercent) { this.skillMatchPercent = skillMatchPercent; }

    public LocalDateTime getAppliedAt() { return appliedAt; }
}
