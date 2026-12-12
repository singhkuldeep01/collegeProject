package com.placement.service;

import com.placement.dto.JobDtos;
import com.placement.exception.ApiException;
import com.placement.model.*;
import com.placement.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final ApplicationRepository applicationRepository;
    private final StudentProfileRepository profileRepository;
    private final EligibilityAndMatchingService matchingService;

    public JobService(
            JobRepository jobRepository,
            CompanyRepository companyRepository,
            ApplicationRepository applicationRepository,
            StudentProfileRepository profileRepository,
            EligibilityAndMatchingService matchingService) {
        this.jobRepository = jobRepository;
        this.companyRepository = companyRepository;
        this.applicationRepository = applicationRepository;
        this.profileRepository = profileRepository;
        this.matchingService = matchingService;
    }

    public List<JobDtos.JobMatchResponse> listJobsForUser(User user) {
        StudentProfile profile = user.getRole() == User.Role.STUDENT
                ? profileRepository.findByUserId(user.getId()).orElse(null)
                : null;

        return jobRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(job -> toJobMatch(job, profile))
                .toList();
    }

    public JobDtos.JobMatchResponse getJobForUser(User user, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Job listing not found."));
        StudentProfile profile = user.getRole() == User.Role.STUDENT
                ? profileRepository.findByUserId(user.getId()).orElse(null)
                : null;
        return toJobMatch(job, profile);
    }

    @Transactional
    public JobDtos.ApplicationSummary applyToJob(User user, Long jobId) {
        if (user.getRole() != User.Role.STUDENT) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only student accounts can apply for jobs.");
        }
        StudentProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complete your student profile first."));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Job listing not found."));

        if (job.getStatus() != Job.JobStatus.OPEN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Applications for this job are closed.");
        }
        if (applicationRepository.existsByStudentProfileIdAndJobId(profile.getId(), jobId)) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already applied to this job.");
        }

        EligibilityAndMatchingService.EvaluationResult eval = matchingService.evaluate(profile, job);
        if (!eval.eligible()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Not eligible to apply: " + String.join("; ", eval.eligibilityReasons()));
        }

        Application app = new Application();
        app.setStudentProfile(profile);
        app.setJob(job);
        app.setEligibilitySnapshot(true);
        app.setSkillMatchPercent(BigDecimal.valueOf(eval.skillMatchPercent()));
        app = applicationRepository.save(app);

        return toApplicationSummary(app);
    }

    public List<JobDtos.ApplicationSummary> listMyApplications(User user) {
        StudentProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found."));
        return applicationRepository.findByStudentProfileIdOrderByAppliedAtDesc(profile.getId())
                .stream().map(this::toApplicationSummary).toList();
    }

    public List<Company> listCompanies() {
        return companyRepository.findAll();
    }

    @Transactional
    public Company createCompany(JobDtos.CreateCompanyRequest req) {
        Company c = new Company();
        c.setName(req.name().trim());
        c.setIndustry(req.industry());
        c.setLocation(req.location());
        c.setWebsite(req.website());
        c.setDescription(req.description());
        return companyRepository.save(c);
    }

    @Transactional
    public Job createJob(JobDtos.CreateJobRequest req) {
        Company company = companyRepository.findById(req.companyId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Company not found."));

        Job job = new Job();
        job.setCompany(company);
        job.setTitle(req.title().trim());
        job.setJobType(req.jobType() != null ? req.jobType() : Job.JobType.FULL_TIME);
        job.setPackageLpa(req.packageLpa());
        job.setLocation(req.location() != null ? req.location() : company.getLocation());
        job.setMinCgpa(req.minCgpa() != null ? req.minCgpa() : new BigDecimal("6.00"));
        job.setMaxBacklogs(req.maxBacklogs() != null ? req.maxBacklogs() : 0);
        job.setAllowedBranches(req.allowedBranches().trim());
        job.setRequiredSkills(req.requiredSkills().trim());
        job.setApplicationDeadline(req.applicationDeadline());
        job.setDescription(req.description());
        return jobRepository.save(job);
    }

    private JobDtos.JobMatchResponse toJobMatch(Job job, StudentProfile profile) {
        EligibilityAndMatchingService.EvaluationResult eval = matchingService.evaluate(profile, job);
        Optional<Application> existing = profile != null
                ? applicationRepository.findByStudentProfileIdAndJobId(profile.getId(), job.getId())
                : Optional.empty();

        return new JobDtos.JobMatchResponse(
                job.getId(),
                job.getCompany().getId(),
                job.getCompany().getName(),
                job.getCompany().getIndustry(),
                job.getTitle(),
                job.getJobType(),
                job.getPackageLpa(),
                job.getLocation(),
                job.getMinCgpa(),
                job.getMaxBacklogs(),
                matchingService.splitCsv(job.getAllowedBranches()),
                matchingService.splitCsv(job.getRequiredSkills()),
                job.getApplicationDeadline(),
                job.getDescription(),
                job.getStatus(),
                eval.eligible(),
                eval.eligibilityReasons(),
                eval.skillMatchPercent(),
                eval.matchedSkills(),
                eval.missingSkills(),
                existing.isPresent(),
                existing.map(Application::getStatus).orElse(null)
        );
    }

    private JobDtos.ApplicationSummary toApplicationSummary(Application app) {
        return new JobDtos.ApplicationSummary(
                app.getId(),
                app.getJob().getId(),
                app.getJob().getTitle(),
                app.getJob().getCompany().getName(),
                app.getJob().getPackageLpa(),
                app.getStatus(),
                app.isEligibilitySnapshot(),
                app.getSkillMatchPercent(),
                app.getAppliedAt()
        );
    }
}
