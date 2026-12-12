# Smart Placement & Career Management System

An initial full-stack prototype for managing student placement profiles, academic eligibility evaluation, skill-based job matching, aptitude/coding practice tests, and TPO/Admin placement drives.

## Project Structure

```text
Gulshan/
├── database/
│   ├── schema.sql          # MySQL 8.0+ relational schema (9 tables)
│   └── seed.sql            # Sample companies, jobs, and practice tests
├── frontend/
│   ├── index.html          # Auth, multi-step registration, dashboard, profile, jobs, tests, TPO admin
│   ├── css/styles.css      # Responsive UI styling
│   └── js/
│       ├── demo-data.js    # Practice test question banks
│       ├── api.js          # Spring Boot REST client + automatic offline prototype fallback
│       └── app.js          # UI state management and views
└── backend/
    ├── pom.xml             # Maven configuration (Spring Boot 3.2.5, Java 17)
    └── src/main/
        ├── resources/
        │   ├── application.properties      # MySQL configuration (default)
        │   └── application-dev.properties  # H2 in-memory MySQL-mode dev profile
        └── java/com/placement/
            ├── SmartPlacementApplication.java
            ├── config/     # CORS config + initial DataSeeder
            ├── controller/ # Health, Auth, Profile, Job, Test, Admin REST controllers
            ├── dto/        # Request/Response records
            ├── exception/  # ApiException + GlobalExceptionHandler
            ├── model/      # JPA entities
            ├── repository/ # Spring Data JPA repositories
            └── service/    # Auth, Profile, Eligibility & Skill Matching, Job, Test services
```

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| Student | `student@college.edu` | `student123` |
| Admin / TPO | `tpo@college.edu` | `admin123` |

---

## Option A: Preview the UI Prototype Immediately (No Java/MySQL Required)

The frontend automatically detects whether the Spring Boot API (`/api/health`) is running. When opened directly via a static server, it runs in **Offline Prototype Mode** using `localStorage` so you can test the multi-step student registration workflow, profile editor, eligibility checker, skill matching, quizzes, and TPO panel right away:

```bash
cd frontend
python3 -m http.server 5500
```

Then open `http://localhost:5500` in your browser.

---

## Option B: Run the Spring Boot Backend + MySQL

### 1. Install Prerequisites (macOS Homebrew)
```bash
brew install openjdk@17 maven mysql
```

### 2. Initialize MySQL Database
Start MySQL and import the schema:
```bash
brew services start mysql
mysql -u root < database/schema.sql
```
*(Update `spring.datasource.username` and `spring.datasource.password` in `backend/src/main/resources/application.properties` if your MySQL credentials differ from `root` / `root`.)*

### 3. Run the Spring Boot Server
From the `backend/` directory:
```bash
cd backend
mvn spring-boot:run
```
Or run without setting up a local MySQL instance using the built-in H2 `dev` profile:
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Once running, open `http://localhost:8080` — Spring Boot serves the `frontend/` UI directly and connects to the REST APIs.

---

## Key REST API Endpoints (for Postman Testing)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health check |
| `POST` | `/api/auth/register` | Register Student or Admin + initialize student profile |
| `POST` | `/api/auth/login` | Authenticate and receive Bearer token |
| `GET` | `/api/profile` | Get authenticated student's full profile & completeness % |
| `PUT` | `/api/profile` | Update academic info, CGPA, backlogs, skills, resume |
| `POST` | `/api/profile/projects` | Add a project to student profile |
| `POST` | `/api/profile/certifications` | Add a certification to student profile |
| `GET` | `/api/jobs` | List jobs with live eligibility verdict & skill match % |
| `POST` | `/api/jobs/{id}/apply` | Submit job application (validates eligibility) |
| `GET` | `/api/applications` | View student's submitted applications |
| `GET` | `/api/tests` | List practice tests |
| `POST` | `/api/tests/{id}/attempt` | Record practice test score |
| `GET` | `/api/admin/overview` | TPO dashboard counts (Admin only) |
| `POST` | `/api/admin/companies` | Create a company (Admin only) |
| `POST` | `/api/admin/jobs` | Publish a new job drive (Admin only) |
