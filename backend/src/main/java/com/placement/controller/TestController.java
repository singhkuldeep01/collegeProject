package com.placement.controller;

import com.placement.dto.TestDtos;
import com.placement.model.User;
import com.placement.service.AuthService;
import com.placement.service.TestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tests")
public class TestController {

    private final AuthService authService;
    private final TestService testService;

    public TestController(AuthService authService, TestService testService) {
        this.authService = authService;
        this.testService = testService;
    }

    @GetMapping
    public ResponseEntity<List<TestDtos.PracticeTestDto>> listTests(
            @RequestHeader("Authorization") String authHeader) {
        authService.requireUser(authHeader);
        return ResponseEntity.ok(testService.listTests());
    }

    @PostMapping("/{id}/attempt")
    public ResponseEntity<TestDtos.TestAttemptDto> submitAttempt(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long id,
            @Valid @RequestBody TestDtos.SubmitAttemptRequest request) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        return ResponseEntity.status(HttpStatus.CREATED).body(testService.submitAttempt(user, id, request));
    }

    @GetMapping("/attempts")
    public ResponseEntity<List<TestDtos.TestAttemptDto>> listAttempts(
            @RequestHeader("Authorization") String authHeader) {
        User user = authService.requireRole(authHeader, User.Role.STUDENT);
        return ResponseEntity.ok(testService.listAttempts(user));
    }
}
