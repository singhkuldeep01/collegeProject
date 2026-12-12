package com.placement.controller;

import com.placement.dto.JobDtos;
import com.placement.model.User;
import com.placement.service.AuthService;
import com.placement.service.JobService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class JobController {

    private final AuthService authService;
    private final JobService jobService;

    public JobController(AuthService authService, JobService jobService) {
        this.authService = authService;
        this.jobService = jobService;
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<JobDtos.JobMatchResponse>> listJobs(
            @RequestHeader("Authorization") String authHeader) {
        User user = authService.requireUser(authHeader);
        return ResponseEntity.ok(jobService.listJobsForUser(user));
    }

    @GetMapping("/jobs/{id}")
    public ResponseEntity<JobDtos.JobMatchResponse> getJob(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long id) {
        User user = authService.requireUser(authHeader);
        return ResponseEntity.ok(jobService.getJobForUser(user, id));
    }

    @PostMapping("/jobs/{id}/apply")
    public ResponseEntity<JobDtos.ApplicationSummary> applyToJob(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long id) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.applyToJob(user, id));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<JobDtos.ApplicationSummary>> myApplications(
            @RequestHeader("Authorization") String authHeader) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        return ResponseEntity.ok(jobService.listMyApplications(user));
    }
}
