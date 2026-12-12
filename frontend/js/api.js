(function () {
    const STORAGE_KEY = "spcms_prototype_db_v1";
    const SESSION_KEY = "spcms_session_v1";

    let backendAvailable = false;

    function getDefaultDb() {
        return {
            nextId: 100,
            users: [
                {
                    id: 1,
                    fullName: "Aarav Sharma",
                    email: "student@college.edu",
                    password: "student123",
                    role: "STUDENT"
                },
                {
                    id: 2,
                    fullName: "Placement Cell Admin",
                    email: "tpo@college.edu",
                    password: "admin123",
                    role: "ADMIN"
                }
            ],
            profiles: [
                {
                    profileId: 1,
                    userId: 1,
                    rollNumber: "2023CSE042",
                    phone: "+91 9876543210",
                    degree: "B.Tech",
                    branch: "CSE",
                    graduationYear: 2027,
                    cgpa: 8.25,
                    tenthPercentage: 91.4,
                    twelfthPercentage: 88.6,
                    activeBacklogs: 0,
                    skills: ["Java", "Spring Boot", "MySQL", "HTML", "CSS", "JavaScript", "Git", "REST API"],
                    resumeUrl: "https://drive.google.com/example-resume",
                    linkedinUrl: "https://linkedin.com/in/aarav-sharma",
                    githubUrl: "https://github.com/aarav-sharma",
                    bio: "Final-year Computer Science student passionate about backend Java systems and web applications.",
                    projects: [
                        {
                            id: 11,
                            title: "Smart Placement & Career Management System",
                            techStack: "Java, Spring Boot, MySQL, HTML, CSS, JS",
                            description: "Centralized placement portal with eligibility evaluation and skill matching.",
                            projectUrl: ""
                        }
                    ],
                    certifications: [
                        {
                            id: 21,
                            name: "Java & Spring Boot REST APIs",
                            issuer: "Coursera",
                            issueDate: "2026-01-15",
                            credentialUrl: ""
                        }
                    ]
                }
            ],
            companies: [
                { id: 1, name: "TechNova Systems", industry: "Enterprise Software", location: "Bengaluru", website: "https://technova.example.com" },
                { id: 2, name: "FinEdge Analytics", industry: "FinTech", location: "Pune", website: "https://finedge.example.com" },
                { id: 3, name: "CloudPulse Labs", industry: "Cloud Infrastructure", location: "Hyderabad", website: "https://cloudpulse.example.com" }
            ],
            jobs: [
                {
                    id: 1,
                    companyId: 1,
                    title: "Associate Software Engineer",
                    jobType: "FULL_TIME",
                    packageLpa: "9.5 LPA",
                    location: "Bengaluru",
                    minCgpa: 7.0,
                    maxBacklogs: 0,
                    allowedBranches: ["CSE", "IT", "ECE"],
                    requiredSkills: ["Java", "Spring Boot", "MySQL", "REST API", "Git"],
                    applicationDeadline: "2026-05-15",
                    description: "Build scalable microservices using Java and Spring Boot.",
                    status: "OPEN"
                },
                {
                    id: 2,
                    companyId: 2,
                    title: "Backend Developer Intern",
                    jobType: "INTERNSHIP",
                    packageLpa: "40k / month",
                    location: "Pune",
                    minCgpa: 6.5,
                    maxBacklogs: 0,
                    allowedBranches: ["CSE", "IT"],
                    requiredSkills: ["Java", "SQL", "HTML", "CSS", "JavaScript"],
                    applicationDeadline: "2026-05-05",
                    description: "6-month internship with PPO opportunity on backend and web modules.",
                    status: "OPEN"
                },
                {
                    id: 3,
                    companyId: 3,
                    title: "Full Stack Engineer Trainee",
                    jobType: "PPO",
                    packageLpa: "11.0 LPA",
                    location: "Hyderabad",
                    minCgpa: 7.5,
                    maxBacklogs: 0,
                    allowedBranches: ["CSE", "IT", "AI&DS"],
                    requiredSkills: ["Java", "Spring Boot", "JavaScript", "MySQL", "Docker", "REST API"],
                    applicationDeadline: "2026-05-25",
                    description: "Work across frontend interfaces and backend API services.",
                    status: "OPEN"
                },
                {
                    id: 4,
                    companyId: 1,
                    title: "QA & Automation Analyst",
                    jobType: "FULL_TIME",
                    packageLpa: "6.5 LPA",
                    location: "Noida",
                    minCgpa: 6.0,
                    maxBacklogs: 1,
                    allowedBranches: ["ALL"],
                    requiredSkills: ["Java", "SQL", "Postman", "Git"],
                    applicationDeadline: "2026-05-20",
                    description: "API testing with Postman, SQL validation, and test automation.",
                    status: "OPEN"
                }
            ],
            applications: [],
            tests: [
                {
                    id: 1,
                    title: "Quantitative Aptitude Sprint",
                    category: "APTITUDE",
                    difficulty: "EASY",
                    durationMinutes: 15,
                    totalQuestions: 5,
                    description: "Percentages, ratios, time-speed-distance, and probability basics."
                },
                {
                    id: 2,
                    title: "Java & Spring Boot Core",
                    category: "TECHNICAL",
                    difficulty: "MEDIUM",
                    durationMinutes: 20,
                    totalQuestions: 5,
                    description: "OOP principles, collections, REST endpoints, and Spring Boot annotations."
                },
                {
                    id: 3,
                    title: "DSA & Problem Solving",
                    category: "CODING",
                    difficulty: "HARD",
                    durationMinutes: 25,
                    totalQuestions: 5,
                    description: "Arrays, hashing, complexity analysis, and recursion."
                }
            ],
            attempts: []
        };
    }

    function loadDb() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            const db = getDefaultDb();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
            return db;
        }
        return JSON.parse(raw);
    }

    function saveDb(db) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    function splitCsv(val) {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        return [...new Set(String(val).split(",").map(s => s.trim()).filter(Boolean))];
    }

    function computeCompleteness(p) {
        let score = 0;
        if (p.rollNumber && p.phone) score += 15;
        if (Number(p.cgpa) > 0) score += 20;
        if (p.skills && p.skills.length > 0) score += 20;
        if (p.resumeUrl) score += 15;
        if (p.projects && p.projects.length > 0) score += 15;
        if (p.certifications && p.certifications.length > 0) score += 10;
        if (p.linkedinUrl || p.githubUrl) score += 5;
        return Math.min(100, score);
    }

    function evaluateJob(profile, job, db) {
        const company = db.companies.find(c => c.id === job.companyId) || { name: "Unknown", industry: "" };
        const reasons = [];

        if (!profile) {
            reasons.push("Student profile required.");
        } else {
            if (Number(profile.cgpa) < Number(job.minCgpa)) {
                reasons.push(`Minimum CGPA ${Number(job.minCgpa).toFixed(2)} required (yours: ${Number(profile.cgpa).toFixed(2)})`);
            }
            if (Number(profile.activeBacklogs) > Number(job.maxBacklogs)) {
                reasons.push(`Max ${job.maxBacklogs} active backlog(s) allowed (yours: ${profile.activeBacklogs})`);
            }
            const allowed = job.allowedBranches.map(b => b.toUpperCase());
            if (!allowed.includes("ALL") && !allowed.includes(String(profile.branch || "").toUpperCase())) {
                reasons.push(`Restricted to branches: ${job.allowedBranches.join(", ")} (yours: ${profile.branch})`);
            }
        }

        const studentSkills = new Set((profile?.skills || []).map(s => s.toLowerCase()));
        const matchedSkills = [];
        const missingSkills = [];
        for (const req of job.requiredSkills) {
            if (studentSkills.has(req.toLowerCase())) {
                matchedSkills.push(req);
            } else {
                missingSkills.push(req);
            }
        }
        const skillMatchPercent = job.requiredSkills.length === 0
            ? 100
            : Math.round((matchedSkills.length * 1000) / job.requiredSkills.length) / 10;

        const existingApp = profile
            ? db.applications.find(a => a.profileId === profile.profileId && a.jobId === job.id)
            : null;

        return {
            ...job,
            companyName: company.name,
            companyIndustry: company.industry,
            eligible: reasons.length === 0,
            eligibilityReasons: reasons,
            skillMatchPercent,
            matchedSkills,
            missingSkills,
            alreadyApplied: Boolean(existingApp),
            applicationStatus: existingApp ? existingApp.status : null
        };
    }

    function getSession() {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    }

    function setSession(session) {
        if (session) {
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        } else {
            localStorage.removeItem(SESSION_KEY);
        }
    }

    async function http(path, options = {}) {
        const session = getSession();
        const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
        if (session?.token) {
            headers.Authorization = `Bearer ${session.token}`;
        }
        const res = await fetch(path, { ...options, headers });
        if (res.status === 204) return null;
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.message || `Request failed (${res.status})`);
        }
        return data;
    }

    async function checkBackend() {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 1200);
            const res = await fetch("/api/health", { signal: controller.signal });
            clearTimeout(timer);
            backendAvailable = res.ok;
        } catch {
            backendAvailable = false;
        }
        return backendAvailable;
    }

    function requireDemoUser(db) {
        const session = getSession();
        if (!session?.user) throw new Error("Please sign in first.");
        const user = db.users.find(u => u.id === session.user.id);
        if (!user) throw new Error("Session expired. Please sign in again.");
        return user;
    }

    function hydrateProfile(user, profile) {
        return {
            ...profile,
            fullName: user.fullName,
            email: user.email,
            completenessPercent: computeCompleteness(profile)
        };
    }

    window.SPCMS_API = {
        checkBackend,
        isBackendAvailable: () => backendAvailable,
        getSession,
        logout: () => setSession(null),

        async login(email, password) {
            if (backendAvailable) {
                const res = await http("/api/auth/login", {
                    method: "POST",
                    body: JSON.stringify({ email, password })
                });
                setSession(res);
                return res;
            }
            const db = loadDb();
            const user = db.users.find(
                u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
            );
            if (!user) throw new Error("Invalid email or password.");
            const res = {
                token: `demo-${user.id}`,
                user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
            };
            setSession(res);
            return res;
        },

        async register(payload) {
            if (backendAvailable) {
                const res = await http("/api/auth/register", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                setSession(res);
                return res;
            }
            const db = loadDb();
            if (db.users.some(u => u.email.toLowerCase() === payload.email.trim().toLowerCase())) {
                throw new Error("An account with this email already exists.");
            }
            const userId = ++db.nextId;
            const user = {
                id: userId,
                fullName: payload.fullName.trim(),
                email: payload.email.trim().toLowerCase(),
                password: payload.password,
                role: payload.role || "STUDENT"
            };
            db.users.push(user);
            if (user.role === "STUDENT") {
                db.profiles.push({
                    profileId: ++db.nextId,
                    userId,
                    rollNumber: payload.rollNumber || "",
                    phone: payload.phone || "",
                    degree: payload.degree || "B.Tech",
                    branch: payload.branch || "CSE",
                    graduationYear: Number(payload.graduationYear) || 2027,
                    cgpa: Number(payload.cgpa) || 0,
                    tenthPercentage: 0,
                    twelfthPercentage: 0,
                    activeBacklogs: Number(payload.activeBacklogs) || 0,
                    skills: splitCsv(payload.skills),
                    resumeUrl: "",
                    linkedinUrl: "",
                    githubUrl: "",
                    bio: "",
                    projects: [],
                    certifications: []
                });
            }
            saveDb(db);
            const res = {
                token: `demo-${user.id}`,
                user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
            };
            setSession(res);
            return res;
        },

        async getProfile() {
            if (backendAvailable) return http("/api/profile");
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            if (!profile) throw new Error("Student profile not found.");
            return hydrateProfile(user, profile);
        },

        async updateProfile(payload) {
            if (backendAvailable) return http("/api/profile", { method: "PUT", body: JSON.stringify(payload) });
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            if (payload.fullName) user.fullName = payload.fullName.trim();
            Object.assign(profile, {
                rollNumber: payload.rollNumber ?? profile.rollNumber,
                phone: payload.phone ?? profile.phone,
                degree: payload.degree ?? profile.degree,
                branch: payload.branch ?? profile.branch,
                graduationYear: Number(payload.graduationYear ?? profile.graduationYear),
                cgpa: Number(payload.cgpa ?? profile.cgpa),
                tenthPercentage: Number(payload.tenthPercentage ?? profile.tenthPercentage),
                twelfthPercentage: Number(payload.twelfthPercentage ?? profile.twelfthPercentage),
                activeBacklogs: Number(payload.activeBacklogs ?? profile.activeBacklogs),
                skills: splitCsv(payload.skills),
                resumeUrl: payload.resumeUrl ?? profile.resumeUrl,
                linkedinUrl: payload.linkedinUrl ?? profile.linkedinUrl,
                githubUrl: payload.githubUrl ?? profile.githubUrl,
                bio: payload.bio ?? profile.bio
            });
            saveDb(db);
            return hydrateProfile(user, profile);
        },

        async addProject(payload) {
            if (backendAvailable) return http("/api/profile/projects", { method: "POST", body: JSON.stringify(payload) });
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            const project = { id: ++db.nextId, ...payload };
            profile.projects.unshift(project);
            saveDb(db);
            return project;
        },

        async deleteProject(id) {
            if (backendAvailable) return http(`/api/profile/projects/${id}`, { method: "DELETE" });
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            profile.projects = profile.projects.filter(p => p.id !== id);
            saveDb(db);
        },

        async addCertification(payload) {
            if (backendAvailable) return http("/api/profile/certifications", { method: "POST", body: JSON.stringify(payload) });
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            const cert = { id: ++db.nextId, ...payload };
            profile.certifications.push(cert);
            saveDb(db);
            return cert;
        },

        async deleteCertification(id) {
            if (backendAvailable) return http(`/api/profile/certifications/${id}`, { method: "DELETE" });
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            profile.certifications = profile.certifications.filter(c => c.id !== id);
            saveDb(db);
        },

        async getJobs() {
            if (backendAvailable) return http("/api/jobs");
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = user.role === "STUDENT" ? db.profiles.find(p => p.userId === user.id) : null;
            return db.jobs.slice().reverse().map(j => evaluateJob(profile, j, db));
        },

        async applyToJob(jobId) {
            if (backendAvailable) return http(`/api/jobs/${jobId}/apply`, { method: "POST" });
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            const job = db.jobs.find(j => j.id === jobId);
            const evalRes = evaluateJob(profile, job, db);
            if (!evalRes.eligible) throw new Error("Not eligible: " + evalRes.eligibilityReasons.join("; "));
            if (evalRes.alreadyApplied) throw new Error("You have already applied to this job.");
            const app = {
                id: ++db.nextId,
                profileId: profile.profileId,
                jobId,
                jobTitle: job.title,
                companyName: evalRes.companyName,
                packageLpa: job.packageLpa,
                status: "APPLIED",
                eligibleAtApply: true,
                skillMatchPercent: evalRes.skillMatchPercent,
                appliedAt: new Date().toISOString()
            };
            db.applications.unshift(app);
            saveDb(db);
            return app;
        },

        async getApplications() {
            if (backendAvailable) return http("/api/applications");
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            return db.applications.filter(a => a.profileId === profile.profileId);
        },

        async getTests() {
            if (backendAvailable) return http("/api/tests");
            return loadDb().tests;
        },

        async submitAttempt(testId, score, maxScore) {
            if (backendAvailable) {
                return http(`/api/tests/${testId}/attempt`, {
                    method: "POST",
                    body: JSON.stringify({ score, maxScore })
                });
            }
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            const test = db.tests.find(t => t.id === testId);
            const attempt = {
                id: ++db.nextId,
                profileId: profile.profileId,
                testId,
                testTitle: test.title,
                category: test.category,
                score,
                maxScore,
                accuracyPercent: Math.round((score * 10000) / maxScore) / 100,
                attemptedAt: new Date().toISOString()
            };
            db.attempts.unshift(attempt);
            saveDb(db);
            return attempt;
        },

        async getAttempts() {
            if (backendAvailable) return http("/api/tests/attempts");
            const db = loadDb();
            const user = requireDemoUser(db);
            const profile = db.profiles.find(p => p.userId === user.id);
            return db.attempts.filter(a => a.profileId === profile.profileId);
        },

        async getAdminOverview() {
            if (backendAvailable) return http("/api/admin/overview");
            const db = loadDb();
            return {
                totalStudents: db.profiles.length,
                totalCompanies: db.companies.length,
                totalJobs: db.jobs.length,
                totalApplications: db.applications.length
            };
        },

        async getAdminStudents() {
            if (backendAvailable) return http("/api/admin/students");
            const db = loadDb();
            return db.profiles.map(p => {
                const u = db.users.find(usr => usr.id === p.userId);
                return hydrateProfile(u, p);
            });
        },

        async getCompanies() {
            if (backendAvailable) return http("/api/admin/companies");
            return loadDb().companies;
        },

        async createCompany(payload) {
            if (backendAvailable) return http("/api/admin/companies", { method: "POST", body: JSON.stringify(payload) });
            const db = loadDb();
            const company = { id: ++db.nextId, ...payload };
            db.companies.push(company);
            saveDb(db);
            return company;
        },

        async createJob(payload) {
            if (backendAvailable) return http("/api/admin/jobs", { method: "POST", body: JSON.stringify(payload) });
            const db = loadDb();
            const job = {
                id: ++db.nextId,
                companyId: Number(payload.companyId),
                title: payload.title,
                jobType: payload.jobType || "FULL_TIME",
                packageLpa: payload.packageLpa,
                location: payload.location,
                minCgpa: Number(payload.minCgpa) || 6.0,
                maxBacklogs: Number(payload.maxBacklogs) || 0,
                allowedBranches: splitCsv(payload.allowedBranches),
                requiredSkills: splitCsv(payload.requiredSkills),
                applicationDeadline: payload.applicationDeadline || "2026-06-01",
                description: payload.description || "",
                status: "OPEN"
            };
            db.jobs.push(job);
            saveDb(db);
            return job;
        }
    };
})();
