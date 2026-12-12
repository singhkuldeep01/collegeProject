-- Smart Placement & Career Management System
-- MySQL 8.0+ Database Schema

CREATE DATABASE IF NOT EXISTS smart_placement_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_placement_db;

-- 1. Users (Authentication & Role-Based Access)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('STUDENT', 'ADMIN') NOT NULL DEFAULT 'STUDENT',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Student Profiles (Academic & Career Details)
CREATE TABLE IF NOT EXISTS student_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    roll_number VARCHAR(50) UNIQUE,
    phone VARCHAR(20),
    degree VARCHAR(80) DEFAULT 'B.Tech',
    branch VARCHAR(100) NOT NULL,
    graduation_year INT NOT NULL,
    cgpa DECIMAL(4, 2) NOT NULL DEFAULT 0.00,
    tenth_percentage DECIMAL(5, 2) DEFAULT 0.00,
    twelfth_percentage DECIMAL(5, 2) DEFAULT 0.00,
    active_backlogs INT NOT NULL DEFAULT 0,
    skills TEXT COMMENT 'Comma-separated skills for quick matching',
    resume_url VARCHAR(500),
    linkedin_url VARCHAR(500),
    github_url VARCHAR(500),
    bio TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_student_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Student Projects
CREATE TABLE IF NOT EXISTS student_projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    tech_stack VARCHAR(255),
    description TEXT,
    project_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_project_student FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);

-- 4. Student Certifications
CREATE TABLE IF NOT EXISTS student_certifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    issuer VARCHAR(150) NOT NULL,
    issue_date DATE,
    credential_url VARCHAR(500),
    CONSTRAINT fk_cert_student FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);

-- 5. Companies
CREATE TABLE IF NOT EXISTS companies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    industry VARCHAR(100),
    location VARCHAR(120),
    website VARCHAR(300),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Jobs / Placement Opportunities
CREATE TABLE IF NOT EXISTS jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    job_type ENUM('FULL_TIME', 'INTERNSHIP', 'PPO') NOT NULL DEFAULT 'FULL_TIME',
    package_lpa VARCHAR(50) COMMENT 'e.g., 8.5 LPA or 35k/month',
    location VARCHAR(120),
    min_cgpa DECIMAL(4, 2) NOT NULL DEFAULT 6.00,
    max_backlogs INT NOT NULL DEFAULT 0,
    allowed_branches VARCHAR(300) NOT NULL COMMENT 'Comma-separated branches or ALL',
    required_skills VARCHAR(500) NOT NULL COMMENT 'Comma-separated required skills',
    application_deadline DATE,
    description TEXT,
    status ENUM('OPEN', 'CLOSED') NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_job_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 7. Student Job Applications
CREATE TABLE IF NOT EXISTS applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    job_id BIGINT NOT NULL,
    status ENUM('APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED') NOT NULL DEFAULT 'APPLIED',
    eligibility_snapshot BOOLEAN NOT NULL DEFAULT TRUE,
    skill_match_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_student_job (student_profile_id, job_id),
    CONSTRAINT fk_app_student FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_app_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

-- 8. Aptitude & Coding Practice Tests
CREATE TABLE IF NOT EXISTS practice_tests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    category ENUM('APTITUDE', 'CODING', 'TECHNICAL', 'VERBAL') NOT NULL,
    difficulty ENUM('EASY', 'MEDIUM', 'HARD') NOT NULL DEFAULT 'MEDIUM',
    duration_minutes INT NOT NULL DEFAULT 20,
    total_questions INT NOT NULL DEFAULT 10,
    description TEXT
);

-- 9. Student Test Attempts
CREATE TABLE IF NOT EXISTS test_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    test_id BIGINT NOT NULL,
    score INT NOT NULL,
    max_score INT NOT NULL,
    accuracy_percent DECIMAL(5, 2) NOT NULL,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_attempt_student FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_attempt_test FOREIGN KEY (test_id) REFERENCES practice_tests(id) ON DELETE CASCADE
);
