(function () {
    const API = window.SPCMS_API;
    const QUIZZES = window.SPCMS_QUIZZES;

    const state = {
        user: null,
        activeTab: "dashboard",
        profile: null,
        jobs: [],
        applications: [],
        tests: [],
        attempts: [],
        jobFilter: "ALL",
        jobSearch: ""
    };

    const $ = (id) => document.getElementById(id);

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function toast(message, type = "info") {
        const container = $("toast-container");
        const el = document.createElement("div");
        el.className = `toast ${type}`;
        el.textContent = message;
        container.appendChild(el);
        setTimeout(() => el.remove(), 3500);
    }

    // ---- Auth & Registration Stepper ----
    function setAuthMode(mode) {
        const isLogin = mode === "login";
        $("tab-login").classList.toggle("active", isLogin);
        $("tab-register").classList.toggle("active", !isLogin);
        $("login-form").classList.toggle("hidden", !isLogin);
        $("register-form").classList.toggle("hidden", isLogin);
    }

    function goToRegStep(step) {
        [1, 2, 3].forEach((n) => {
            $(`reg-step-${n}`).classList.toggle("hidden", n !== step);
            const item = document.querySelector(`.step-item[data-step="${n}"]`);
            item.classList.toggle("active", n === step);
            item.classList.toggle("done", n < step);
        });
    }

    function syncSkillChipsFromInput() {
        const current = $("reg-skills").value
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean);
        document.querySelectorAll("#reg-skill-suggestions .chip-toggle").forEach((btn) => {
            btn.classList.toggle("selected", current.includes(btn.dataset.skill.toLowerCase()));
        });
    }

    function setupAuthListeners() {
        $("tab-login").addEventListener("click", () => setAuthMode("login"));
        $("tab-register").addEventListener("click", () => setAuthMode("register"));

        $("reg-next-1").addEventListener("click", () => {
            const name = $("reg-name").value.trim();
            const email = $("reg-email").value.trim();
            const pass = $("reg-password").value;
            if (!name || !email || pass.length < 6) {
                toast("Enter full name, valid email, and password (min 6 chars).", "error");
                return;
            }
            if ($("reg-role").value === "ADMIN") {
                $("register-form").requestSubmit();
                return;
            }
            goToRegStep(2);
        });

        $("reg-back-2").addEventListener("click", () => goToRegStep(1));
        $("reg-next-2").addEventListener("click", () => {
            const cgpa = Number($("reg-cgpa").value);
            if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
                toast("Please enter a valid CGPA between 0 and 10.", "error");
                return;
            }
            syncSkillChipsFromInput();
            goToRegStep(3);
        });
        $("reg-back-3").addEventListener("click", () => goToRegStep(2));

        document.querySelectorAll("#reg-skill-suggestions .chip-toggle").forEach((btn) => {
            btn.addEventListener("click", () => {
                const skill = btn.dataset.skill;
                const list = $("reg-skills").value.split(",").map((s) => s.trim()).filter(Boolean);
                const idx = list.findIndex((s) => s.toLowerCase() === skill.toLowerCase());
                if (idx >= 0) {
                    list.splice(idx, 1);
                } else {
                    list.push(skill);
                }
                $("reg-skills").value = list.join(", ");
                syncSkillChipsFromInput();
            });
        });
        $("reg-skills").addEventListener("input", syncSkillChipsFromInput);

        $("login-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
                const res = await API.login($("login-email").value, $("login-password").value);
                onAuthenticated(res.user);
                toast(`Welcome back, ${res.user.fullName}!`, "success");
            } catch (err) {
                toast(err.message, "error");
            }
        });

        $("register-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
                const res = await API.register({
                    fullName: $("reg-name").value,
                    email: $("reg-email").value,
                    password: $("reg-password").value,
                    role: $("reg-role").value,
                    rollNumber: $("reg-roll").value,
                    phone: $("reg-phone").value,
                    degree: $("reg-degree").value,
                    branch: $("reg-branch").value,
                    graduationYear: Number($("reg-year").value),
                    cgpa: Number($("reg-cgpa").value),
                    activeBacklogs: Number($("reg-backlogs").value),
                    skills: $("reg-skills").value
                });
                onAuthenticated(res.user);
                toast("Registration completed!", "success");
            } catch (err) {
                toast(err.message, "error");
            }
        });

        $("demo-student-btn").addEventListener("click", async () => {
            try {
                const res = await API.login("student@college.edu", "student123");
                onAuthenticated(res.user);
                toast("Signed in as Demo Student (Aarav Sharma).", "success");
            } catch (err) {
                toast(err.message, "error");
            }
        });

        $("demo-admin-btn").addEventListener("click", async () => {
            try {
                const res = await API.login("tpo@college.edu", "admin123");
                onAuthenticated(res.user);
                toast("Signed in as Demo TPO Admin.", "success");
            } catch (err) {
                toast(err.message, "error");
            }
        });

        $("logout-btn").addEventListener("click", () => {
            API.logout();
            state.user = null;
            $("app-view").classList.add("hidden");
            $("auth-view").classList.remove("hidden");
            goToRegStep(1);
            setAuthMode("login");
        });
    }

    // ---- Navigation & App Bootstrap ----
    async function onAuthenticated(user) {
        state.user = user;
        $("auth-view").classList.add("hidden");
        $("app-view").classList.remove("hidden");
        $("sidebar-user-name").textContent = user.fullName;
        $("sidebar-user-email").textContent = user.email;
        $("user-avatar").textContent = (user.fullName || "U").charAt(0).toUpperCase();
        $("sidebar-role-label").textContent = user.role === "ADMIN" ? "TPO / Admin Portal" : "Student Portal";

        const modeText = API.isBackendAvailable()
            ? "Connected: Spring Boot API"
            : "Offline Prototype Mode";
        $("app-mode-indicator").textContent = modeText;

        state.activeTab = user.role === "ADMIN" ? "admin-overview" : "dashboard";
        renderNav();
        await renderActiveView();
    }

    function renderNav() {
        const nav = $("sidebar-nav");
        const items = state.user.role === "ADMIN"
            ? [
                { id: "admin-overview", label: "📊 Placement Overview" },
                { id: "admin-jobs", label: "🏢 Companies & Jobs" },
                { id: "admin-students", label: "🎓 Students Directory" }
            ]
            : [
                { id: "dashboard", label: "🏠 Dashboard" },
                { id: "profile", label: "👤 My Profile" },
                { id: "jobs", label: "💼 Jobs & Matching" },
                { id: "applications", label: "📨 My Applications" },
                { id: "tests", label: "📝 Practice Tests" }
            ];

        nav.innerHTML = items.map((item) => `
            <button type="button" class="nav-item ${state.activeTab === item.id ? "active" : ""}" data-tab="${item.id}">
                ${item.label}
            </button>
        `).join("");

        nav.querySelectorAll(".nav-item").forEach((btn) => {
            btn.addEventListener("click", async () => {
                state.activeTab = btn.dataset.tab;
                renderNav();
                await renderActiveView();
            });
        });
    }

    async function renderActiveView() {
        $("topbar-actions").innerHTML = "";
        try {
            if (state.user.role === "STUDENT") {
                if (state.activeTab === "dashboard") await renderStudentDashboard();
                else if (state.activeTab === "profile") await renderStudentProfile();
                else if (state.activeTab === "jobs") await renderJobsView();
                else if (state.activeTab === "applications") await renderApplicationsView();
                else if (state.activeTab === "tests") await renderTestsView();
            } else {
                if (state.activeTab === "admin-overview") await renderAdminOverview();
                else if (state.activeTab === "admin-jobs") await renderAdminJobs();
                else if (state.activeTab === "admin-students") await renderAdminStudents();
            }
        } catch (err) {
            $("view-content").innerHTML = `<div class="card"><p>${escapeHtml(err.message)}</p></div>`;
            toast(err.message, "error");
        }
    }

    // ---- Student Views ----
    async function renderStudentDashboard() {
        $("page-title").textContent = "Student Dashboard";
        $("page-subtitle").textContent = "Personalized placement readiness, eligibility & skill match summary";

        const [profile, jobs, apps, attempts] = await Promise.all([
            API.getProfile(),
            API.getJobs(),
            API.getApplications(),
            API.getAttempts()
        ]);
        state.profile = profile;
        state.jobs = jobs;
        state.applications = apps;
        state.attempts = attempts;

        const eligibleJobs = jobs.filter((j) => j.eligible);
        const avgAccuracy = attempts.length
            ? (attempts.reduce((sum, a) => sum + Number(a.accuracyPercent), 0) / attempts.length).toFixed(1) + "%"
            : "—";

        const topMatches = jobs
            .slice()
            .sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.skillMatchPercent - a.skillMatchPercent)
            .slice(0, 3);

        const missingSkillSet = [...new Set(eligibleJobs.flatMap((j) => j.missingSkills))];

        $("view-content").innerHTML = `
            <div class="kpi-grid">
                <div class="card kpi-card">
                    <span class="kpi-label">Profile Completeness</span>
                    <span class="kpi-value">${profile.completenessPercent}%</span>
                    <div class="progress-bar"><div class="progress-fill ${profile.completenessPercent >= 75 ? "high" : "medium"}" style="width:${profile.completenessPercent}%"></div></div>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-label">Eligible Opportunities</span>
                    <span class="kpi-value">${eligibleJobs.length} / ${jobs.length}</span>
                    <span class="kpi-hint">CGPA ${Number(profile.cgpa).toFixed(2)} • ${escapeHtml(profile.branch)}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-label">Applications Sent</span>
                    <span class="kpi-value">${apps.length}</span>
                    <span class="kpi-hint">Active placement drives</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-label">Practice Test Avg</span>
                    <span class="kpi-value">${avgAccuracy}</span>
                    <span class="kpi-hint">${attempts.length} test(s) completed</span>
                </div>
            </div>

            <div class="grid-2">
                <div class="card">
                    <div class="section-header">
                        <h3>Top Matched Jobs</h3>
                        <button class="btn btn-outline btn-sm" id="dash-see-jobs">Browse All</button>
                    </div>
                    ${topMatches.map((job) => `
                        <div style="padding:12px 0; border-bottom:1px solid var(--border);">
                            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                                <div>
                                    <strong>${escapeHtml(job.title)}</strong>
                                    <div class="muted">${escapeHtml(job.companyName)} • ${escapeHtml(job.packageLpa || "")}</div>
                                </div>
                                <span class="badge ${job.eligible ? "badge-success" : "badge-danger"}">
                                    ${job.eligible ? "Eligible" : "Ineligible"} • ${job.skillMatchPercent}% Match
                                </span>
                            </div>
                        </div>
                    `).join("")}
                </div>

                <div class="card">
                    <div class="section-header">
                        <h3>Skill Gap Insights</h3>
                        <button class="btn btn-outline btn-sm" id="dash-edit-profile">Update Skills</button>
                    </div>
                    <p class="muted" style="margin-bottom:12px;">
                        Your current skills (${profile.skills.length}):
                    </p>
                    <div class="skill-tags" style="margin-bottom:16px;">
                        ${profile.skills.length
                            ? profile.skills.map((s) => `<span class="skill-tag matched">${escapeHtml(s)}</span>`).join("")
                            : `<span class="muted">No skills added yet.</span>`}
                    </div>
                    <p class="muted" style="margin-bottom:8px;">
                        Recommended skills to unlock higher match scores in eligible roles:
                    </p>
                    <div class="skill-tags">
                        ${missingSkillSet.length
                            ? missingSkillSet.map((s) => `<span class="skill-tag missing">+ ${escapeHtml(s)}</span>`).join("")
                            : `<span class="badge badge-success">You match all required skills for eligible roles!</span>`}
                    </div>
                </div>
            </div>
        `;

        $("dash-see-jobs").addEventListener("click", () => {
            state.activeTab = "jobs";
            renderNav();
            renderActiveView();
        });
        $("dash-edit-profile").addEventListener("click", () => {
            state.activeTab = "profile";
            renderNav();
            renderActiveView();
        });
    }

    async function renderStudentProfile() {
        $("page-title").textContent = "My Student Profile";
        $("page-subtitle").textContent = "Maintain your academics, skills, resume, projects & certifications";

        const p = await API.getProfile();
        state.profile = p;

        $("view-content").innerHTML = `
            <div class="grid-2">
                <div class="card">
                    <div class="section-header">
                        <h3>Academic &amp; Career Details</h3>
                        <span class="badge badge-primary">${p.completenessPercent}% Complete</span>
                    </div>
                    <form id="profile-form">
                        <div class="form-row">
                            <div class="form-group">
                                <label>Full Name</label>
                                <input id="pf-name" value="${escapeHtml(p.fullName)}" required />
                            </div>
                            <div class="form-group">
                                <label>Roll Number</label>
                                <input id="pf-roll" value="${escapeHtml(p.rollNumber || "")}" />
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Branch</label>
                                <select id="pf-branch">
                                    ${["CSE", "IT", "ECE", "AI&DS", "ME"].map((b) =>
                                        `<option value="${b}" ${p.branch === b ? "selected" : ""}>${b}</option>`
                                    ).join("")}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Graduation Year</label>
                                <input id="pf-year" type="number" value="${p.graduationYear || 2027}" />
                            </div>
                        </div>
                        <div class="form-row-3">
                            <div class="form-group">
                                <label>CGPA</label>
                                <input id="pf-cgpa" type="number" step="0.01" min="0" max="10" value="${p.cgpa ?? 0}" />
                            </div>
                            <div class="form-group">
                                <label>Active Backlogs</label>
                                <input id="pf-backlogs" type="number" min="0" value="${p.activeBacklogs ?? 0}" />
                            </div>
                            <div class="form-group">
                                <label>Phone</label>
                                <input id="pf-phone" value="${escapeHtml(p.phone || "")}" />
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Skills (comma-separated)</label>
                            <input id="pf-skills" value="${escapeHtml((p.skills || []).join(", "))}" />
                        </div>
                        <div class="form-group">
                            <label>Resume Link (Drive / PDF URL)</label>
                            <input id="pf-resume" value="${escapeHtml(p.resumeUrl || "")}" placeholder="https://..." />
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>LinkedIn URL</label>
                                <input id="pf-linkedin" value="${escapeHtml(p.linkedinUrl || "")}" />
                            </div>
                            <div class="form-group">
                                <label>GitHub URL</label>
                                <input id="pf-github" value="${escapeHtml(p.githubUrl || "")}" />
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Career Summary / Bio</label>
                            <textarea id="pf-bio" rows="2">${escapeHtml(p.bio || "")}</textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">Save Profile Changes</button>
                    </form>
                </div>

                <div style="display:flex; flex-direction:column; gap:20px;">
                    <div class="card">
                        <div class="section-header">
                            <h3>Projects</h3>
                        </div>
                        <form id="project-form" style="margin-bottom:14px;">
                            <div class="form-row">
                                <input id="proj-title" placeholder="Project Title *" required />
                                <input id="proj-tech" placeholder="Tech Stack (e.g. Java, MySQL)" />
                            </div>
                            <div style="margin-top:8px; display:flex; gap:8px;">
                                <input id="proj-desc" placeholder="Short description" />
                                <button class="btn btn-primary btn-sm" type="submit">Add</button>
                            </div>
                        </form>
                        ${(p.projects || []).length ? p.projects.map((pr) => `
                            <div style="padding:10px 0; border-top:1px solid var(--border); display:flex; justify-content:space-between; gap:10px;">
                                <div>
                                    <strong>${escapeHtml(pr.title)}</strong>
                                    <div class="muted">${escapeHtml(pr.techStack || "")}</div>
                                    <div class="muted">${escapeHtml(pr.description || "")}</div>
                                </div>
                                <button class="btn btn-danger-outline btn-sm del-proj" data-id="${pr.id}" type="button">Delete</button>
                            </div>
                        `).join("") : `<p class="muted">No projects added yet.</p>`}
                    </div>

                    <div class="card">
                        <div class="section-header">
                            <h3>Certifications</h3>
                        </div>
                        <form id="cert-form" style="margin-bottom:14px;">
                            <div class="form-row">
                                <input id="cert-name" placeholder="Certification Name *" required />
                                <input id="cert-issuer" placeholder="Issuer (e.g. AWS, Coursera) *" required />
                            </div>
                            <div style="margin-top:8px; display:flex; gap:8px;">
                                <input id="cert-date" type="date" />
                                <button class="btn btn-primary btn-sm" type="submit">Add</button>
                            </div>
                        </form>
                        ${(p.certifications || []).length ? p.certifications.map((c) => `
                            <div style="padding:10px 0; border-top:1px solid var(--border); display:flex; justify-content:space-between; gap:10px;">
                                <div>
                                    <strong>${escapeHtml(c.name)}</strong>
                                    <div class="muted">${escapeHtml(c.issuer)} ${c.issueDate ? "• " + escapeHtml(c.issueDate) : ""}</div>
                                </div>
                                <button class="btn btn-danger-outline btn-sm del-cert" data-id="${c.id}" type="button">Delete</button>
                            </div>
                        `).join("") : `<p class="muted">No certifications added yet.</p>`}
                    </div>
                </div>
            </div>
        `;

        $("profile-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
                await API.updateProfile({
                    fullName: $("pf-name").value,
                    rollNumber: $("pf-roll").value,
                    phone: $("pf-phone").value,
                    branch: $("pf-branch").value,
                    graduationYear: Number($("pf-year").value),
                    cgpa: Number($("pf-cgpa").value),
                    activeBacklogs: Number($("pf-backlogs").value),
                    skills: $("pf-skills").value,
                    resumeUrl: $("pf-resume").value,
                    linkedinUrl: $("pf-linkedin").value,
                    githubUrl: $("pf-github").value,
                    bio: $("pf-bio").value
                });
                toast("Profile updated! Job eligibility recalculated.", "success");
                renderStudentProfile();
            } catch (err) {
                toast(err.message, "error");
            }
        });

        $("project-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
                await API.addProject({
                    title: $("proj-title").value,
                    techStack: $("proj-tech").value,
                    description: $("proj-desc").value
                });
                toast("Project added.", "success");
                renderStudentProfile();
            } catch (err) {
                toast(err.message, "error");
            }
        });

        $("cert-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
                await API.addCertification({
                    name: $("cert-name").value,
                    issuer: $("cert-issuer").value,
                    issueDate: $("cert-date").value || null
                });
                toast("Certification added.", "success");
                renderStudentProfile();
            } catch (err) {
                toast(err.message, "error");
            }
        });

        document.querySelectorAll(".del-proj").forEach((btn) => {
            btn.addEventListener("click", async () => {
                await API.deleteProject(Number(btn.dataset.id));
                toast("Project removed.");
                renderStudentProfile();
            });
        });

        document.querySelectorAll(".del-cert").forEach((btn) => {
            btn.addEventListener("click", async () => {
                await API.deleteCertification(Number(btn.dataset.id));
                toast("Certification removed.");
                renderStudentProfile();
            });
        });
    }

    async function renderJobsView() {
        $("page-title").textContent = "Jobs & Smart Eligibility Matching";
        $("page-subtitle").textContent = "Browse open placement drives with live academic eligibility & skill match scoring";

        state.jobs = await API.getJobs();
        drawJobsView();
    }

    function drawJobsView() {
        const search = state.jobSearch.toLowerCase();
        const filtered = state.jobs.filter((j) => {
            if (state.jobFilter === "ELIGIBLE" && !j.eligible) return false;
            if (state.jobFilter === "APPLIED" && !j.alreadyApplied) return false;
            if (search) {
                const hay = `${j.title} ${j.companyName} ${j.requiredSkills.join(" ")}`.toLowerCase();
                if (!hay.includes(search)) return false;
            }
            return true;
        });

        $("view-content").innerHTML = `
            <div class="filter-bar">
                <input id="job-search-input" type="search" placeholder="Search role, company, or skill..." value="${escapeHtml(state.jobSearch)}" />
                <button class="btn ${state.jobFilter === "ALL" ? "btn-primary" : "btn-outline"} btn-sm filter-btn" data-filter="ALL">All (${state.jobs.length})</button>
                <button class="btn ${state.jobFilter === "ELIGIBLE" ? "btn-primary" : "btn-outline"} btn-sm filter-btn" data-filter="ELIGIBLE">Eligible Only (${state.jobs.filter(j => j.eligible).length})</button>
                <button class="btn ${state.jobFilter === "APPLIED" ? "btn-primary" : "btn-outline"} btn-sm filter-btn" data-filter="APPLIED">Applied (${state.jobs.filter(j => j.alreadyApplied).length})</button>
            </div>

            <div class="job-list">
                ${filtered.length ? filtered.map((job) => `
                    <div class="card job-card">
                        <div class="job-card-top">
                            <div>
                                <h3>${escapeHtml(job.title)}</h3>
                                <div class="muted">${escapeHtml(job.companyName)} • ${escapeHtml(job.location || "Remote")} • <strong>${escapeHtml(job.packageLpa || "CTC TBD")}</strong></div>
                            </div>
                            <div style="display:flex; gap:8px; align-items:center;">
                                <span class="badge badge-primary">${escapeHtml(job.jobType)}</span>
                                <span class="badge ${job.eligible ? "badge-success" : "badge-danger"}">
                                    ${job.eligible ? "✓ Eligible" : "✕ Not Eligible"}
                                </span>
                            </div>
                        </div>

                        <p class="muted">${escapeHtml(job.description || "")}</p>

                        <div class="job-meta">
                            <span>Min CGPA: <strong>${Number(job.minCgpa).toFixed(2)}</strong></span>
                            <span>Max Backlogs: <strong>${job.maxBacklogs}</strong></span>
                            <span>Branches: <strong>${escapeHtml(job.allowedBranches.join(", "))}</strong></span>
                            <span>Deadline: <strong>${escapeHtml(job.applicationDeadline || "Open")}</strong></span>
                        </div>

                        <div class="eligibility-box ${job.eligible ? "ok" : "fail"}">
                            ${job.eligible
                                ? "✓ You meet all academic criteria (CGPA, backlogs, and branch) for this drive."
                                : "Eligibility issues: " + escapeHtml(job.eligibilityReasons.join(" • "))}
                        </div>

                        <div>
                            <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:6px;">
                                <span>Skill Match Score</span>
                                <strong>${job.skillMatchPercent}%</strong>
                            </div>
                            <div class="progress-bar" style="margin-bottom:10px;">
                                <div class="progress-fill ${job.skillMatchPercent >= 70 ? "high" : "medium"}" style="width:${job.skillMatchPercent}%"></div>
                            </div>
                            <div class="skill-tags">
                                ${job.matchedSkills.map((s) => `<span class="skill-tag matched">✓ ${escapeHtml(s)}</span>`).join("")}
                                ${job.missingSkills.map((s) => `<span class="skill-tag missing">Missing: ${escapeHtml(s)}</span>`).join("")}
                            </div>
                        </div>

                        <div class="job-card-footer">
                            <span class="muted">
                                ${job.alreadyApplied ? `Application Status: <strong>${escapeHtml(job.applicationStatus)}</strong>` : "Ready to submit"}
                            </span>
                            <button
                                class="btn ${job.alreadyApplied ? "btn-outline" : "btn-primary"} btn-sm apply-btn"
                                data-id="${job.id}"
                                ${!job.eligible || job.alreadyApplied ? "disabled" : ""}
                            >
                                ${job.alreadyApplied ? "Applied ✓" : "Apply Now"}
                            </button>
                        </div>
                    </div>
                `).join("") : `<div class="card"><p class="muted">No job listings match your filter.</p></div>`}
            </div>
        `;

        $("job-search-input").addEventListener("input", (e) => {
            state.jobSearch = e.target.value;
            drawJobsView();
        });
        document.querySelectorAll(".filter-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                state.jobFilter = btn.dataset.filter;
                drawJobsView();
            });
        });
        document.querySelectorAll(".apply-btn").forEach((btn) => {
            btn.addEventListener("click", async () => {
                try {
                    await API.applyToJob(Number(btn.dataset.id));
                    toast("Application submitted successfully!", "success");
                    await renderJobsView();
                } catch (err) {
                    toast(err.message, "error");
                }
            });
        });
    }

    async function renderApplicationsView() {
        $("page-title").textContent = "My Applications";
        $("page-subtitle").textContent = "Track companies you applied to and your skill match snapshot";

        const apps = await API.getApplications();
        $("view-content").innerHTML = `
            <div class="card table-wrap">
                ${apps.length ? `
                    <table>
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Role</th>
                                <th>Package</th>
                                <th>Skill Match</th>
                                <th>Status</th>
                                <th>Applied On</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${apps.map((a) => `
                                <tr>
                                    <td><strong>${escapeHtml(a.companyName)}</strong></td>
                                    <td>${escapeHtml(a.jobTitle)}</td>
                                    <td>${escapeHtml(a.packageLpa || "—")}</td>
                                    <td>${a.skillMatchPercent}%</td>
                                    <td><span class="badge badge-primary">${escapeHtml(a.status)}</span></td>
                                    <td class="muted">${new Date(a.appliedAt).toLocaleDateString()}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                ` : `<p class="muted">You haven't applied to any jobs yet. Visit "Jobs &amp; Matching" to apply.</p>`}
            </div>
        `;
    }

    async function renderTestsView() {
        $("page-title").textContent = "Aptitude & Coding Practice";
        $("page-subtitle").textContent = "Take quick assessments and track your preparation performance";

        const [tests, attempts] = await Promise.all([API.getTests(), API.getAttempts()]);
        state.tests = tests;
        state.attempts = attempts;

        $("view-content").innerHTML = `
            <div class="grid-2" style="margin-bottom:24px;">
                ${tests.map((t) => `
                    <div class="card">
                        <div class="section-header">
                            <span class="badge badge-primary">${escapeHtml(t.category)}</span>
                            <span class="badge badge-warning">${escapeHtml(t.difficulty)}</span>
                        </div>
                        <h3 style="margin-bottom:6px;">${escapeHtml(t.title)}</h3>
                        <p class="muted" style="margin-bottom:14px;">${escapeHtml(t.description || "")}</p>
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <span class="muted">${t.totalQuestions} Questions • ${t.durationMinutes} mins</span>
                            <button class="btn btn-primary btn-sm start-quiz-btn" data-id="${t.id}">Start Practice</button>
                        </div>
                    </div>
                `).join("")}
            </div>

            <div class="card table-wrap">
                <h3 style="margin-bottom:12px;">Recent Attempt History</h3>
                ${attempts.length ? `
                    <table>
                        <thead>
                            <tr>
                                <th>Assessment</th>
                                <th>Category</th>
                                <th>Score</th>
                                <th>Accuracy</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${attempts.map((a) => `
                                <tr>
                                    <td><strong>${escapeHtml(a.testTitle)}</strong></td>
                                    <td>${escapeHtml(a.category)}</td>
                                    <td>${a.score} / ${a.maxScore}</td>
                                    <td><span class="badge ${Number(a.accuracyPercent) >= 60 ? "badge-success" : "badge-warning"}">${a.accuracyPercent}%</span></td>
                                    <td class="muted">${new Date(a.attemptedAt).toLocaleString()}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                ` : `<p class="muted">No practice tests attempted yet. Start one above!</p>`}
            </div>
        `;

        document.querySelectorAll(".start-quiz-btn").forEach((btn) => {
            btn.addEventListener("click", () => openQuizModal(Number(btn.dataset.id)));
        });
    }

    function openQuizModal(testId) {
        const test = state.tests.find((t) => t.id === testId);
        const questions = QUIZZES[test.category] || QUIZZES.APTITUDE;

        $("quiz-modal-title").textContent = test.title;
        $("quiz-modal-meta").textContent = `${test.category} • ${questions.length} Questions`;

        $("quiz-modal-body").innerHTML = `
            <form id="quiz-submit-form">
                ${questions.map((q, idx) => `
                    <div class="quiz-question">
                        <strong>Q${idx + 1}. ${escapeHtml(q.q)}</strong>
                        <div class="quiz-options">
                            ${q.options.map((opt, oIdx) => `
                                <label class="quiz-option">
                                    <input type="radio" name="q_${idx}" value="${oIdx}" required />
                                    <span>${escapeHtml(opt)}</span>
                                </label>
                            `).join("")}
                        </div>
                    </div>
                `).join("")}
                <button type="submit" class="btn btn-primary btn-full">Submit Assessment</button>
            </form>
        `;

        $("quiz-modal").classList.remove("hidden");

        $("quiz-submit-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            let score = 0;
            questions.forEach((q, idx) => {
                const selected = document.querySelector(`input[name="q_${idx}"]:checked`);
                if (selected && Number(selected.value) === q.answer) {
                    score++;
                }
            });
            try {
                await API.submitAttempt(testId, score, questions.length);
                $("quiz-modal").classList.add("hidden");
                toast(`Submitted! You scored ${score}/${questions.length}.`, "success");
                renderTestsView();
            } catch (err) {
                toast(err.message, "error");
            }
        });
    }

    // ---- Admin / TPO Views ----
    async function renderAdminOverview() {
        $("page-title").textContent = "TPO / Admin Overview";
        $("page-subtitle").textContent = "Campus placement statistics and quick management";

        const [overview, jobs] = await Promise.all([API.getAdminOverview(), API.getJobs()]);
        $("view-content").innerHTML = `
            <div class="kpi-grid">
                <div class="card kpi-card"><span class="kpi-label">Registered Students</span><span class="kpi-value">${overview.totalStudents}</span></div>
                <div class="card kpi-card"><span class="kpi-label">Partner Companies</span><span class="kpi-value">${overview.totalCompanies}</span></div>
                <div class="card kpi-card"><span class="kpi-label">Active Job Drives</span><span class="kpi-value">${overview.totalJobs}</span></div>
                <div class="card kpi-card"><span class="kpi-label">Total Applications</span><span class="kpi-value">${overview.totalApplications}</span></div>
            </div>
            <div class="card table-wrap">
                <h3 style="margin-bottom:12px;">Published Opportunities</h3>
                <table>
                    <thead>
                        <tr><th>Company</th><th>Role</th><th>Package</th><th>Min CGPA</th><th>Branches</th><th>Required Skills</th></tr>
                    </thead>
                    <tbody>
                        ${jobs.map((j) => `
                            <tr>
                                <td><strong>${escapeHtml(j.companyName)}</strong></td>
                                <td>${escapeHtml(j.title)}</td>
                                <td>${escapeHtml(j.packageLpa || "—")}</td>
                                <td>${Number(j.minCgpa).toFixed(2)}</td>
                                <td>${escapeHtml(j.allowedBranches.join(", "))}</td>
                                <td>${escapeHtml(j.requiredSkills.join(", "))}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    async function renderAdminJobs() {
        $("page-title").textContent = "Manage Companies & Jobs";
        $("page-subtitle").textContent = "Add hiring partners and publish jobs with eligibility criteria";

        const companies = await API.getCompanies();
        $("view-content").innerHTML = `
            <div class="grid-2">
                <div class="card">
                    <h3 style="margin-bottom:14px;">Add New Company</h3>
                    <form id="admin-company-form">
                        <div class="form-group"><label>Company Name *</label><input id="comp-name" required placeholder="e.g. DataBridge Corp" /></div>
                        <div class="form-row">
                            <div class="form-group"><label>Industry</label><input id="comp-industry" placeholder="Software / FinTech" /></div>
                            <div class="form-group"><label>Location</label><input id="comp-loc" placeholder="Bengaluru" /></div>
                        </div>
                        <div class="form-group"><label>Website</label><input id="comp-web" placeholder="https://..." /></div>
                        <button class="btn btn-primary" type="submit">Add Company</button>
                    </form>
                </div>

                <div class="card">
                    <h3 style="margin-bottom:14px;">Post New Job Opportunity</h3>
                    <form id="admin-job-form">
                        <div class="form-group">
                            <label>Company *</label>
                            <select id="job-company" required>
                                ${companies.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}
                            </select>
                        </div>
                        <div class="form-row">
                            <div class="form-group"><label>Job Title *</label><input id="job-title" required placeholder="Software Engineer" /></div>
                            <div class="form-group"><label>Package / Stipend</label><input id="job-pkg" placeholder="8.0 LPA" /></div>
                        </div>
                        <div class="form-row-3">
                            <div class="form-group">
                                <label>Job Type</label>
                                <select id="job-type">
                                    <option value="FULL_TIME">Full Time</option>
                                    <option value="INTERNSHIP">Internship</option>
                                    <option value="PPO">PPO</option>
                                </select>
                            </div>
                            <div class="form-group"><label>Min CGPA</label><input id="job-cgpa" type="number" step="0.1" value="7.0" /></div>
                            <div class="form-group"><label>Max Backlogs</label><input id="job-backlogs" type="number" value="0" /></div>
                        </div>
                        <div class="form-row">
                            <div class="form-group"><label>Allowed Branches *</label><input id="job-branches" value="CSE,IT" required /></div>
                            <div class="form-group"><label>Location</label><input id="job-loc" placeholder="Bengaluru" /></div>
                        </div>
                        <div class="form-group"><label>Required Skills (comma-separated) *</label><input id="job-skills" value="Java, Spring Boot, MySQL" required /></div>
                        <div class="form-group"><label>Description</label><textarea id="job-desc" rows="2"></textarea></div>
                        <button class="btn btn-primary" type="submit">Publish Job</button>
                    </form>
                </div>
            </div>
        `;

        $("admin-company-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
                await API.createCompany({
                    name: $("comp-name").value,
                    industry: $("comp-industry").value,
                    location: $("comp-loc").value,
                    website: $("comp-web").value
                });
                toast("Company added!", "success");
                renderAdminJobs();
            } catch (err) {
                toast(err.message, "error");
            }
        });

        $("admin-job-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
                await API.createJob({
                    companyId: Number($("job-company").value),
                    title: $("job-title").value,
                    jobType: $("job-type").value,
                    packageLpa: $("job-pkg").value,
                    location: $("job-loc").value,
                    minCgpa: Number($("job-cgpa").value),
                    maxBacklogs: Number($("job-backlogs").value),
                    allowedBranches: $("job-branches").value,
                    requiredSkills: $("job-skills").value,
                    description: $("job-desc").value
                });
                toast("Job opportunity published!", "success");
                renderAdminJobs();
            } catch (err) {
                toast(err.message, "error");
            }
        });
    }

    async function renderAdminStudents() {
        $("page-title").textContent = "Students Directory";
        $("page-subtitle").textContent = "Monitor student profiles, academic eligibility metrics, and skills";

        const students = await API.getAdminStudents();
        $("view-content").innerHTML = `
            <div class="card table-wrap">
                <table>
                    <thead>
                        <tr><th>Name</th><th>Roll No</th><th>Branch</th><th>CGPA</th><th>Backlogs</th><th>Skills</th><th>Profile %</th></tr>
                    </thead>
                    <tbody>
                        ${students.map((s) => `
                            <tr>
                                <td><strong>${escapeHtml(s.fullName)}</strong><div class="muted">${escapeHtml(s.email)}</div></td>
                                <td>${escapeHtml(s.rollNumber || "—")}</td>
                                <td>${escapeHtml(s.branch)} (${s.graduationYear})</td>
                                <td>${Number(s.cgpa).toFixed(2)}</td>
                                <td>${s.activeBacklogs}</td>
                                <td>${escapeHtml((s.skills || []).join(", "))}</td>
                                <td><span class="badge badge-primary">${s.completenessPercent}%</span></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ---- Init ----
    async function init() {
        setupAuthListeners();
        $("close-quiz-modal").addEventListener("click", () => $("quiz-modal").classList.add("hidden"));

        const online = await API.checkBackend();
        $("auth-mode-pill").textContent = online
            ? "🟢 Backend Connected: Spring Boot REST API"
            : "🟡 Offline Prototype Mode (Start Spring Boot on :8080 for MySQL/API persistence)";

        const session = API.getSession();
        if (session?.user) {
            onAuthenticated(session.user);
        }
    }

    document.addEventListener("DOMContentLoaded", init);
})();
