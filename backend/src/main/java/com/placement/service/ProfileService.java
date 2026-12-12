package com.placement.service;

import com.placement.dto.ProfileDtos;
import com.placement.exception.ApiException;
import com.placement.model.StudentCertification;
import com.placement.model.StudentProfile;
import com.placement.model.StudentProject;
import com.placement.model.User;
import com.placement.repository.StudentCertificationRepository;
import com.placement.repository.StudentProfileRepository;
import com.placement.repository.StudentProjectRepository;
import com.placement.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProfileService {

    private final StudentProfileRepository profileRepository;
    private final StudentProjectRepository projectRepository;
    private final StudentCertificationRepository certificationRepository;
    private final UserRepository userRepository;
    private final EligibilityAndMatchingService matchingService;

    public ProfileService(
            StudentProfileRepository profileRepository,
            StudentProjectRepository projectRepository,
            StudentCertificationRepository certificationRepository,
            UserRepository userRepository,
            EligibilityAndMatchingService matchingService) {
        this.profileRepository = profileRepository;
        this.projectRepository = projectRepository;
        this.certificationRepository = certificationRepository;
        this.userRepository = userRepository;
        this.matchingService = matchingService;
    }

    public StudentProfile getProfileForUser(User user) {
        return profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found for this account."));
    }

    public ProfileDtos.StudentProfileResponse getProfileResponse(User user) {
        StudentProfile profile = getProfileForUser(user);
        return toResponse(profile);
    }

    @Transactional
    public ProfileDtos.StudentProfileResponse updateProfile(User user, ProfileDtos.UpdateProfileRequest req) {
        StudentProfile profile = getProfileForUser(user);

        if (req.fullName() != null && !req.fullName().isBlank()) {
            user.setFullName(req.fullName().trim());
            userRepository.save(user);
        }
        if (req.rollNumber() != null) profile.setRollNumber(blankToNull(req.rollNumber()));
        if (req.phone() != null) profile.setPhone(blankToNull(req.phone()));
        if (req.degree() != null && !req.degree().isBlank()) profile.setDegree(req.degree().trim());
        if (req.branch() != null && !req.branch().isBlank()) profile.setBranch(req.branch().trim());
        if (req.graduationYear() != null) profile.setGraduationYear(req.graduationYear());
        if (req.cgpa() != null) profile.setCgpa(req.cgpa());
        if (req.tenthPercentage() != null) profile.setTenthPercentage(req.tenthPercentage());
        if (req.twelfthPercentage() != null) profile.setTwelfthPercentage(req.twelfthPercentage());
        if (req.activeBacklogs() != null) profile.setActiveBacklogs(req.activeBacklogs());
        if (req.skills() != null) profile.setSkills(req.skills().trim());
        if (req.resumeUrl() != null) profile.setResumeUrl(blankToNull(req.resumeUrl()));
        if (req.linkedinUrl() != null) profile.setLinkedinUrl(blankToNull(req.linkedinUrl()));
        if (req.githubUrl() != null) profile.setGithubUrl(blankToNull(req.githubUrl()));
        if (req.bio() != null) profile.setBio(blankToNull(req.bio()));

        profile = profileRepository.save(profile);
        return toResponse(profile);
    }

    @Transactional
    public ProfileDtos.ProjectDto addProject(User user, ProfileDtos.ProjectRequest req) {
        StudentProfile profile = getProfileForUser(user);
        StudentProject project = new StudentProject();
        project.setStudentProfile(profile);
        project.setTitle(req.title().trim());
        project.setTechStack(blankToNull(req.techStack()));
        project.setDescription(blankToNull(req.description()));
        project.setProjectUrl(blankToNull(req.projectUrl()));
        project = projectRepository.save(project);
        return toProjectDto(project);
    }

    @Transactional
    public void deleteProject(User user, Long projectId) {
        StudentProfile profile = getProfileForUser(user);
        StudentProject project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found."));
        if (!project.getStudentProfile().getId().equals(profile.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot delete another student's project.");
        }
        projectRepository.delete(project);
    }

    @Transactional
    public ProfileDtos.CertificationDto addCertification(User user, ProfileDtos.CertificationRequest req) {
        StudentProfile profile = getProfileForUser(user);
        StudentCertification cert = new StudentCertification();
        cert.setStudentProfile(profile);
        cert.setName(req.name().trim());
        cert.setIssuer(req.issuer().trim());
        cert.setIssueDate(req.issueDate());
        cert.setCredentialUrl(blankToNull(req.credentialUrl()));
        cert = certificationRepository.save(cert);
        return toCertDto(cert);
    }

    @Transactional
    public void deleteCertification(User user, Long certId) {
        StudentProfile profile = getProfileForUser(user);
        StudentCertification cert = certificationRepository.findById(certId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Certification not found."));
        if (!cert.getStudentProfile().getId().equals(profile.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot delete another student's certification.");
        }
        certificationRepository.delete(cert);
    }

    public ProfileDtos.StudentProfileResponse toResponse(StudentProfile profile) {
        List<ProfileDtos.ProjectDto> projects = projectRepository
                .findByStudentProfileIdOrderByCreatedAtDesc(profile.getId())
                .stream().map(this::toProjectDto).toList();
        List<ProfileDtos.CertificationDto> certs = certificationRepository
                .findByStudentProfileId(profile.getId())
                .stream().map(this::toCertDto).toList();
        List<String> skills = matchingService.splitCsv(profile.getSkills());

        int completeness = computeCompleteness(profile, skills, projects, certs);

        return new ProfileDtos.StudentProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getUser().getFullName(),
                profile.getUser().getEmail(),
                profile.getRollNumber(),
                profile.getPhone(),
                profile.getDegree(),
                profile.getBranch(),
                profile.getGraduationYear(),
                profile.getCgpa(),
                profile.getTenthPercentage(),
                profile.getTwelfthPercentage(),
                profile.getActiveBacklogs(),
                skills,
                profile.getResumeUrl(),
                profile.getLinkedinUrl(),
                profile.getGithubUrl(),
                profile.getBio(),
                completeness,
                projects,
                certs
        );
    }

    private int computeCompleteness(
            StudentProfile p,
            List<String> skills,
            List<ProfileDtos.ProjectDto> projects,
            List<ProfileDtos.CertificationDto> certs) {
        int score = 0;
        if (hasText(p.getRollNumber()) && hasText(p.getPhone())) score += 15;
        if (p.getCgpa() != null && p.getCgpa().compareTo(BigDecimal.ZERO) > 0) score += 20;
        if (!skills.isEmpty()) score += 20;
        if (hasText(p.getResumeUrl())) score += 15;
        if (!projects.isEmpty()) score += 15;
        if (!certs.isEmpty()) score += 10;
        if (hasText(p.getLinkedinUrl()) || hasText(p.getGithubUrl())) score += 5;
        return Math.min(100, score);
    }

    private ProfileDtos.ProjectDto toProjectDto(StudentProject p) {
        return new ProfileDtos.ProjectDto(p.getId(), p.getTitle(), p.getTechStack(), p.getDescription(), p.getProjectUrl());
    }

    private ProfileDtos.CertificationDto toCertDto(StudentCertification c) {
        return new ProfileDtos.CertificationDto(c.getId(), c.getName(), c.getIssuer(), c.getIssueDate(), c.getCredentialUrl());
    }

    private boolean hasText(String s) {
        return s != null && !s.isBlank();
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
