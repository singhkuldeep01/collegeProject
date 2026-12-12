package com.placement.service;

import com.placement.dto.AuthDtos;
import com.placement.exception.ApiException;
import com.placement.model.StudentProfile;
import com.placement.model.User;
import com.placement.repository.StudentProfileRepository;
import com.placement.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final Map<String, Long> tokenStore = new ConcurrentHashMap<>();

    public AuthService(UserRepository userRepository, StudentProfileRepository studentProfileRepository) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User.Role role = parseRole(request.role());
        if (role == User.Role.STUDENT && request.rollNumber() != null && !request.rollNumber().isBlank()) {
            if (studentProfileRepository.existsByRollNumberIgnoreCase(request.rollNumber().trim())) {
                throw new ApiException(HttpStatus.CONFLICT, "This roll number is already registered.");
            }
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(role);
        user = userRepository.save(user);

        if (role == User.Role.STUDENT) {
            StudentProfile profile = new StudentProfile();
            profile.setUser(user);
            profile.setRollNumber(blankToNull(request.rollNumber()));
            profile.setPhone(blankToNull(request.phone()));
            profile.setDegree(request.degree() != null && !request.degree().isBlank() ? request.degree().trim() : "B.Tech");
            profile.setBranch(request.branch() != null && !request.branch().isBlank() ? request.branch().trim() : "CSE");
            profile.setGraduationYear(request.graduationYear() != null ? request.graduationYear() : 2027);
            profile.setCgpa(request.cgpa() != null ? request.cgpa() : BigDecimal.ZERO);
            profile.setActiveBacklogs(request.activeBacklogs() != null ? request.activeBacklogs() : 0);
            profile.setSkills(request.skills() != null ? request.skills().trim() : "");
            studentProfileRepository.save(profile);
        }

        String token = issueToken(user);
        return new AuthDtos.AuthResponse(token, toSummary(user));
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = issueToken(user);
        return new AuthDtos.AuthResponse(token, toSummary(user));
    }

    public User requireUser(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing or invalid Authorization header.");
        }
        String token = authHeader.substring(7).trim();
        Long userId = tokenStore.get(token);
        if (userId == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Session expired or invalid token. Please log in again.");
        }
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }

    public User requireRole(String authHeader, User.Role expectedRole) {
        User user = requireUser(authHeader);
        if (user.getRole() != expectedRole) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access restricted to " + expectedRole + " accounts.");
        }
        return user;
    }

    public AuthDtos.UserSummary toSummary(User user) {
        return new AuthDtos.UserSummary(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }

    private String issueToken(User user) {
        String token = UUID.randomUUID().toString();
        tokenStore.put(token, user.getId());
        return token;
    }

    private User.Role parseRole(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            return User.Role.STUDENT;
        }
        try {
            return User.Role.valueOf(rawRole.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Role must be STUDENT or ADMIN.");
        }
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
