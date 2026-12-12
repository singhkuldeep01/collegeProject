package com.placement.controller;

import com.placement.dto.JobDtos;
import com.placement.dto.ProfileDtos;
import com.placement.model.Company;
import com.placement.model.Job;
import com.placement.model.User;
import com.placement.repository.*;
import com.placement.service.AuthService;
import com.placement.service.JobService;
import com.placement.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AuthService authService;
    private final JobService jobService;
    private final ProfileService profileService;
    private final StudentProfileRepository profileRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public AdminController(
            AuthService authService,
            JobService jobService,
            ProfileService profileService,
            StudentProfileRepository profileRepository,
            CompanyRepository companyRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository) {
        this.authService = authService;
        this.jobService = jobService;
        this.profileService = profileService;
        this.profileRepository = profileRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Long>> overview(@RequestHeader("Authorization") String authHeader) {
        authService.requireRole(authHeader, User.Role.ADMIN);
        return ResponseEntity.ok(Map.of(
                "totalStudents", profileRepository.count(),
                "totalCompanies", companyRepository.count(),
                "totalJobs", jobRepository.count(),
                "totalApplications", applicationRepository.count()
        ));
    }

    @GetMapping("/students")
    public ResponseEntity<List<ProfileDtos.StudentProfileResponse>> listStudents(
            @RequestHeader("Authorization") String authHeader) {
        authService.requireRole(authHeader, User.Role.ADMIN);
        return ResponseEntity.ok(profileRepository.findAll().stream()
                .map(profileService::toResponse)
                .toList());
    }

    @GetMapping("/companies")
    public ResponseEntity<List<Company>> listCompanies(@RequestHeader("Authorization") String authHeader) {
        authService.requireRole(authHeader, User.Role.ADMIN);
        return ResponseEntity.ok(jobService.listCompanies());
    }

    @PostMapping("/companies")
    public ResponseEntity<Company> createCompany(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody JobDtos.CreateCompanyRequest request) {
        authService.requireRole(authHeader, User.Role.ADMIN);
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createCompany(request));
    }

    @PostMapping("/jobs")
    public ResponseEntity<Job> createJob(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody JobDtos.CreateJobRequest request) {
        authService.requireRole(authHeader, User.Role.ADMIN);
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(request));
    }
}
