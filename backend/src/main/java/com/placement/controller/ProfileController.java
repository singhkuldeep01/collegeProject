package com.placement.controller;

import com.placement.dto.ProfileDtos;
import com.placement.model.User;
import com.placement.service.AuthService;
import com.placement.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final AuthService authService;
    private final ProfileService profileService;

    public ProfileController(AuthService authService, ProfileService profileService) {
        this.authService = authService;
        this.profileService = profileService;
    }

    @GetMapping
    public ResponseEntity<ProfileDtos.StudentProfileResponse> getProfile(
            @RequestHeader("Authorization") String authHeader) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        return ResponseEntity.ok(profileService.getProfileResponse(user));
    }

    @PutMapping
    public ResponseEntity<ProfileDtos.StudentProfileResponse> updateProfile(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody ProfileDtos.UpdateProfileRequest request) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        return ResponseEntity.ok(profileService.updateProfile(user, request));
    }

    @PostMapping("/projects")
    public ResponseEntity<ProfileDtos.ProjectDto> addProject(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody ProfileDtos.ProjectRequest request) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        return ResponseEntity.status(HttpStatus.CREATED).body(profileService.addProject(user, request));
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Void> deleteProject(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long id) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        profileService.deleteProject(user, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/certifications")
    public ResponseEntity<ProfileDtos.CertificationDto> addCertification(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody ProfileDtos.CertificationRequest request) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        return ResponseEntity.status(HttpStatus.CREATED).body(profileService.addCertification(user, request));
    }

    @DeleteMapping("/certifications/{id}")
    public ResponseEntity<Void> deleteCertification(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long id) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        profileService.deleteCertification(user, id);
        return ResponseEntity.noContent().build();
    }
}
