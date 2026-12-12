-- Sample Seed Data for Smart Placement & Career Management System
USE smart_placement_db;

-- Companies
INSERT INTO companies (id, name, industry, location, website, description) VALUES
(1, 'TechNova Systems', 'Enterprise Software', 'Bengaluru', 'https://technova.example.com', 'Cloud-native enterprise software and SaaS solutions.'),
(2, 'FinEdge Analytics', 'FinTech', 'Pune', 'https://finedge.example.com', 'Data engineering and real-time financial risk analytics.'),
(3, 'CloudPulse Labs', 'Cloud Infrastructure', 'Hyderabad', 'https://cloudpulse.example.com', 'Distributed systems, DevOps automation, and observability.');

-- Jobs
INSERT INTO jobs (id, company_id, title, job_type, package_lpa, location, min_cgpa, max_backlogs, allowed_branches, required_skills, application_deadline, description, status) VALUES
(1, 1, 'Associate Software Engineer', 'FULL_TIME', '9.5 LPA', 'Bengaluru', 7.00, 0, 'CSE,IT,ECE', 'Java,Spring Boot,MySQL,REST API,Git', '2026-04-30', 'Build scalable microservices using Java and Spring Boot.', 'OPEN'),
(2, 2, 'Backend Developer Intern', 'INTERNSHIP', '40k / month', 'Pune', 6.50, 0, 'CSE,IT', 'Java,SQL,HTML,CSS,JavaScript', '2026-04-20', '6-month internship with PPO opportunity on backend and web modules.', 'OPEN'),
(3, 3, 'Full Stack Engineer Trainee', 'PPO', '11.0 LPA', 'Hyderabad', 7.50, 0, 'CSE,IT,AI&DS', 'Java,Spring Boot,JavaScript,MySQL,Docker,REST API', '2026-05-15', 'Work across frontend interfaces and backend API services.', 'OPEN'),
(4, 1, 'QA & Automation Analyst', 'FULL_TIME', '6.5 LPA', 'Noida', 6.00, 1, 'ALL', 'Java,SQL,Postman,Git', '2026-05-05', 'API testing with Postman, SQL validation, and test automation.', 'OPEN');

-- Practice Tests
INSERT INTO practice_tests (id, title, category, difficulty, duration_minutes, total_questions, description) VALUES
(1, 'Quantitative Aptitude Sprint', 'APTITUDE', 'EASY', 15, 5, 'Percentages, ratios, time-speed-distance, and probability basics.'),
(2, 'Java & Spring Boot Core', 'TECHNICAL', 'MEDIUM', 20, 5, 'OOP principles, collections, REST endpoints, and Spring Boot annotations.'),
(3, 'SQL & Database Design', 'TECHNICAL', 'MEDIUM', 15, 5, 'Joins, normalization, primary/foreign keys, and query optimization.'),
(4, 'DSA & Problem Solving', 'CODING', 'HARD', 25, 5, 'Arrays, hashing, complexity analysis, and recursion.');
