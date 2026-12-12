package com.placement.config;

import com.placement.model.*;
import com.placement.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final StudentProjectRepository projectRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final PracticeTestRepository testRepository;

    public DataSeeder(
            UserRepository userRepository,
            StudentProfileRepository profileRepository,
            StudentProjectRepository projectRepository,
            CompanyRepository companyRepository,
            JobRepository jobRepository,
            PracticeTestRepository testRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.projectRepository = projectRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.testRepository = testRepository;
    }

    @Override
    public void run(String... args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        if (!userRepository.existsByEmailIgnoreCase("student@college.edu")) {
            User student = new User();
            student.setFullName("Aarav Sharma");
            student.setEmail("student@college.edu");
            student.setPasswordHash(encoder.encode("student123"));
            student.setRole(User.Role.STUDENT);
            student = userRepository.save(student);

            StudentProfile profile = new StudentProfile();
            profile.setUser(student);
            profile.setRollNumber("2023CSE042");
            profile.setPhone("+91 9876543210");
            profile.setDegree("B.Tech");
            profile.setBranch("CSE");
            profile.setGraduationYear(2027);
            profile.setCgpa(new BigDecimal("8.25"));
            profile.setTenthPercentage(new BigDecimal("91.40"));
            profile.setTwelfthPercentage(new BigDecimal("88.60"));
            profile.setActiveBacklogs(0);
            profile.setSkills("Java, Spring Boot, MySQL, HTML, CSS, JavaScript, Git, REST API");
            profile.setResumeUrl("https://drive.google.com/example-resume");
            profile.setBio("Final-year Computer Science student passionate about backend Java systems and web applications.");
            profile = profileRepository.save(profile);

            StudentProject p1 = new StudentProject();
            p1.setStudentProfile(profile);
            p1.setTitle("Smart Placement & Career Management System");
            p1.setTechStack("Java, Spring Boot, MySQL, HTML, CSS, JS");
            p1.setDescription("Centralized placement portal with eligibility evaluation and skill matching.");
            projectRepository.save(p1);
        }

        if (!userRepository.existsByEmailIgnoreCase("tpo@college.edu")) {
            User admin = new User();
            admin.setFullName("Placement Cell Admin");
            admin.setEmail("tpo@college.edu");
            admin.setPasswordHash(encoder.encode("admin123"));
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
        }

        if (companyRepository.count() == 0) {
            Company c1 = new Company();
            c1.setName("TechNova Systems");
            c1.setIndustry("Enterprise Software");
            c1.setLocation("Bengaluru");
            c1.setWebsite("https://technova.example.com");
            c1.setDescription("Cloud-native enterprise software and SaaS solutions.");

            Company c2 = new Company();
            c2.setName("FinEdge Analytics");
            c2.setIndustry("FinTech");
            c2.setLocation("Pune");
            c2.setWebsite("https://finedge.example.com");
            c2.setDescription("Data engineering and real-time financial risk analytics.");

            Company c3 = new Company();
            c3.setName("CloudPulse Labs");
            c3.setIndustry("Cloud Infrastructure");
            c3.setLocation("Hyderabad");
            c3.setWebsite("https://cloudpulse.example.com");
            c3.setDescription("Distributed systems, DevOps automation, and observability.");

            List<Company> saved = companyRepository.saveAll(List.of(c1, c2, c3));

            Job j1 = new Job();
            j1.setCompany(saved.get(0));
            j1.setTitle("Associate Software Engineer");
            j1.setJobType(Job.JobType.FULL_TIME);
            j1.setPackageLpa("9.5 LPA");
            j1.setLocation("Bengaluru");
            j1.setMinCgpa(new BigDecimal("7.00"));
            j1.setMaxBacklogs(0);
            j1.setAllowedBranches("CSE,IT,ECE");
            j1.setRequiredSkills("Java,Spring Boot,MySQL,REST API,Git");
            j1.setApplicationDeadline(LocalDate.now().plusDays(25));
            j1.setDescription("Build scalable microservices using Java and Spring Boot.");

            Job j2 = new Job();
            j2.setCompany(saved.get(1));
            j2.setTitle("Backend Developer Intern");
            j2.setJobType(Job.JobType.INTERNSHIP);
            j2.setPackageLpa("40k / month");
            j2.setLocation("Pune");
            j2.setMinCgpa(new BigDecimal("6.50"));
            j2.setMaxBacklogs(0);
            j2.setAllowedBranches("CSE,IT");
            j2.setRequiredSkills("Java,SQL,HTML,CSS,JavaScript");
            j2.setApplicationDeadline(LocalDate.now().plusDays(18));
            j2.setDescription("6-month internship with PPO opportunity on backend and web modules.");

            Job j3 = new Job();
            j3.setCompany(saved.get(2));
            j3.setTitle("Full Stack Engineer Trainee");
            j3.setJobType(Job.JobType.PPO);
            j3.setPackageLpa("11.0 LPA");
            j3.setLocation("Hyderabad");
            j3.setMinCgpa(new BigDecimal("7.50"));
            j3.setMaxBacklogs(0);
            j3.setAllowedBranches("CSE,IT,AI&DS");
            j3.setRequiredSkills("Java,Spring Boot,JavaScript,MySQL,Docker,REST API");
            j3.setApplicationDeadline(LocalDate.now().plusDays(35));
            j3.setDescription("Work across frontend interfaces and backend API services.");

            Job j4 = new Job();
            j4.setCompany(saved.get(0));
            j4.setTitle("QA & Automation Analyst");
            j4.setJobType(Job.JobType.FULL_TIME);
            j4.setPackageLpa("6.5 LPA");
            j4.setLocation("Noida");
            j4.setMinCgpa(new BigDecimal("6.00"));
            j4.setMaxBacklogs(1);
            j4.setAllowedBranches("ALL");
            j4.setRequiredSkills("Java,SQL,Postman,Git");
            j4.setApplicationDeadline(LocalDate.now().plusDays(30));
            j4.setDescription("API testing with Postman, SQL validation, and test automation.");

            jobRepository.saveAll(List.of(j1, j2, j3, j4));
        }

        if (testRepository.count() == 0) {
            PracticeTest t1 = new PracticeTest();
            t1.setTitle("Quantitative Aptitude Sprint");
            t1.setCategory(PracticeTest.TestCategory.APTITUDE);
            t1.setDifficulty(PracticeTest.Difficulty.EASY);
            t1.setDurationMinutes(15);
            t1.setTotalQuestions(5);
            t1.setDescription("Percentages, ratios, time-speed-distance, and probability basics.");

            PracticeTest t2 = new PracticeTest();
            t2.setTitle("Java & Spring Boot Core");
            t2.setCategory(PracticeTest.TestCategory.TECHNICAL);
            t2.setDifficulty(PracticeTest.Difficulty.MEDIUM);
            t2.setDurationMinutes(20);
            t2.setTotalQuestions(5);
            t2.setDescription("OOP principles, collections, REST endpoints, and Spring Boot annotations.");

            PracticeTest t3 = new PracticeTest();
            t3.setTitle("SQL & Database Design");
            t3.setCategory(PracticeTest.TestCategory.TECHNICAL);
            t3.setDifficulty(PracticeTest.Difficulty.MEDIUM);
            t3.setDurationMinutes(15);
            t3.setTotalQuestions(5);
            t3.setDescription("Joins, normalization, primary/foreign keys, and query optimization.");

            PracticeTest t4 = new PracticeTest();
            t4.setTitle("DSA & Problem Solving");
            t4.setCategory(PracticeTest.TestCategory.CODING);
            t4.setDifficulty(PracticeTest.Difficulty.HARD);
            t4.setDurationMinutes(25);
            t4.setTotalQuestions(5);
            t4.setDescription("Arrays, hashing, complexity analysis, and recursion.");

            testRepository.saveAll(List.of(t1, t2, t3, t4));
        }
    }
}
