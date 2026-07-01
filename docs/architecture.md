# 🏗️ Architecture Documentation

> AI Sprint Planning Assistant — System Architecture & Design

---

## Table of Contents

- [System Overview](#system-overview)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [AI Engine Architecture](#ai-engine-architecture)
- [Database Schema](#database-schema)
- [Data Flow Diagrams](#data-flow-diagrams)
- [Security Architecture](#security-architecture)
- [Deployment Architecture](#deployment-architecture)

---

## System Overview

The AI Sprint Planning Assistant is a full-stack application with three major subsystems: a React-based SPA frontend, an Express-based REST API backend, and an AI/ML engine that runs within the backend process.

```mermaid
graph TB
    subgraph "Client Layer"
        Browser["🌐 Browser"]
    end

    subgraph "Presentation Layer"
        Nginx["Nginx Reverse Proxy"]
    end

    subgraph "Application Layer"
        Express["Express API Server"]
        Auth["Auth Middleware"]
        Validation["Zod Validation"]
        Controllers["Controllers"]
        Services["Services"]
        Repositories["Repositories"]
    end

    subgraph "AI/ML Layer"
        Estimator["Story Point Estimator"]
        Velocity["Velocity Predictor"]
        Planner["Sprint Planner (GA)"]
        TF["TensorFlow.js Runtime"]
        OpenAI["OpenAI Client"]
    end

    subgraph "Data Layer"
        Prisma["Prisma ORM"]
        PostgreSQL["PostgreSQL 15"]
        Models["Saved ML Models"]
    end

    Browser -->|HTTPS| Nginx
    Nginx -->|Static Files| Browser
    Nginx -->|/api/*| Express
    Express --> Auth --> Validation --> Controllers
    Controllers --> Services
    Services --> Repositories
    Services --> Estimator
    Services --> Velocity
    Services --> Planner
    Estimator --> TF
    Estimator -.->|Optional| OpenAI
    Planner --> Velocity
    Repositories --> Prisma --> PostgreSQL
    TF --> Models
```

### Key Design Principles

| Principle | Implementation |
|---|---|
| **Separation of Concerns** | Layered architecture (Routes → Controllers → Services → Repositories) |
| **Type Safety** | Shared TypeScript types between frontend and backend |
| **Stateless API** | JWT-based authentication, no server-side sessions |
| **Graceful Degradation** | AI features work without OpenAI; local TensorFlow model is the primary engine |
| **Container-Ready** | Docker multi-stage builds with health checks |

---

## Frontend Architecture

### Component Hierarchy

```mermaid
graph TB
    App["App"]
    Router["RouterProvider"]
    Layout["Layout"]
    Auth["AuthGuard"]

    subgraph "Pages"
        Dashboard["DashboardPage"]
        Projects["ProjectsPage"]
        Sprint["SprintPage"]
        Board["BoardPage"]
        AI["AIAssistantPage"]
        Settings["SettingsPage"]
    end

    subgraph "Feature Components"
        VelocityChart["VelocityChart"]
        BurndownChart["BurndownChart"]
        TaskCard["TaskCard"]
        SprintPlanner["SprintPlanner"]
        EstimationPanel["EstimationPanel"]
        KanbanBoard["KanbanBoard"]
        TaskForm["TaskForm"]
    end

    subgraph "Shared Components"
        Button["Button"]
        Modal["Modal"]
        DataTable["DataTable"]
        Badge["Badge"]
        Sidebar["Sidebar"]
        Navbar["Navbar"]
    end

    App --> Router --> Layout --> Auth
    Auth --> Dashboard
    Auth --> Projects
    Auth --> Sprint
    Auth --> Board
    Auth --> AI
    Auth --> Settings

    Dashboard --> VelocityChart
    Dashboard --> BurndownChart
    Sprint --> SprintPlanner
    Sprint --> EstimationPanel
    Board --> KanbanBoard
    KanbanBoard --> TaskCard
    AI --> EstimationPanel
```

### State Management

```mermaid
graph LR
    subgraph "Zustand Stores"
        AuthStore["AuthStore<br/>user, tokens, login/logout"]
        ProjectStore["ProjectStore<br/>projects, active project"]
        SprintStore["SprintStore<br/>sprints, active sprint"]
        TaskStore["TaskStore<br/>tasks, filters, CRUD"]
        UIStore["UIStore<br/>sidebar, modals, toasts"]
    end

    subgraph "React Query"
        ServerCache["Server State Cache<br/>auto-refetch, invalidation"]
    end

    subgraph "Components"
        C["React Components"]
    end

    C -->|read/write| AuthStore
    C -->|read/write| ProjectStore
    C -->|read/write| SprintStore
    C -->|read/write| TaskStore
    C -->|read/write| UIStore
    C -->|queries/mutations| ServerCache
```

### Frontend Technology Decisions

| Choice | Rationale |
|---|---|
| **Zustand** over Redux | Minimal boilerplate, first-class TypeScript support, good for mid-size apps |
| **React Query** for server state | Automatic cache invalidation, background refetching, optimistic updates |
| **Tailwind CSS** | Rapid prototyping, consistent design tokens, tree-shaken in production |
| **Recharts** | Declarative charting with React, responsive, good for burndown/velocity charts |

---

## Backend Architecture

### Layered Architecture

```mermaid
graph TB
    subgraph "HTTP Layer"
        Routes["Routes<br/>Define endpoints & method"]
        Middleware["Middleware Stack<br/>CORS, Auth, Rate Limit, Logging"]
    end

    subgraph "Controller Layer"
        AuthCtrl["AuthController"]
        ProjectCtrl["ProjectController"]
        SprintCtrl["SprintController"]
        TaskCtrl["TaskController"]
        AICtrl["AIController"]
        DashCtrl["DashboardController"]
    end

    subgraph "Service Layer"
        AuthSvc["AuthService<br/>JWT, hashing, tokens"]
        ProjectSvc["ProjectService<br/>CRUD, status transitions"]
        SprintSvc["SprintService<br/>CRUD, start/complete"]
        TaskSvc["TaskService<br/>CRUD, move, bulk ops"]
        AISvc["AIService<br/>Orchestrates AI engines"]
        DashSvc["DashboardService<br/>Aggregations"]
    end

    subgraph "Repository Layer"
        UserRepo["UserRepository"]
        ProjectRepo["ProjectRepository"]
        SprintRepo["SprintRepository"]
        TaskRepo["TaskRepository"]
    end

    subgraph "Data Layer"
        Prisma["Prisma Client"]
        DB["PostgreSQL"]
    end

    Routes --> Middleware --> AuthCtrl & ProjectCtrl & SprintCtrl & TaskCtrl & AICtrl & DashCtrl
    AuthCtrl --> AuthSvc
    ProjectCtrl --> ProjectSvc
    SprintCtrl --> SprintSvc
    TaskCtrl --> TaskSvc
    AICtrl --> AISvc
    DashCtrl --> DashSvc
    AuthSvc --> UserRepo
    ProjectSvc --> ProjectRepo
    SprintSvc --> SprintRepo
    TaskSvc --> TaskRepo
    DashSvc --> SprintRepo & TaskRepo
    UserRepo & ProjectRepo & SprintRepo & TaskRepo --> Prisma --> DB
```

### Layer Responsibilities

| Layer | Purpose | Rules |
|---|---|---|
| **Routes** | Map HTTP methods/paths to controllers | No business logic; only routing |
| **Controllers** | Parse requests, validate input, format responses | No direct DB access; delegates to services |
| **Services** | Business rules, orchestration, transactions | No HTTP concepts (req/res); pure logic |
| **Repositories** | Data access patterns, Prisma queries | No business logic; returns raw entities |

### Middleware Pipeline

```
Request
  │
  ├── 1. CORS (cross-origin filtering)
  ├── 2. Helmet (security headers)
  ├── 3. Rate Limiter (per-IP throttling)
  ├── 4. Body Parser (JSON parsing)
  ├── 5. Request Logger (morgan)
  ├── 6. Auth Guard (JWT verification) ← per-route
  ├── 7. Role Guard (RBAC check) ← per-route
  ├── 8. Zod Validation (schema check) ← per-route
  ├── 9. Controller Handler
  └── 10. Error Handler (global catch)
```

---

## AI Engine Architecture

### Model Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Untrained: App starts (no model files)
    Untrained --> Training: Sufficient data collected
    Training --> Trained: Model saved to disk
    Trained --> Inference: Estimation requested
    Inference --> Trained: Result returned
    Trained --> Retraining: New sprint completed
    Retraining --> Trained: Model updated
```

### Estimation Pipeline

```mermaid
graph LR
    subgraph "Input"
        Task["Task Data<br/>title, description,<br/>complexity, labels"]
    end

    subgraph "Feature Extraction"
        NLP["Text Features<br/>keyword extraction,<br/>length, patterns"]
        Meta["Metadata Features<br/>complexity score,<br/>dependency count,<br/>historical avg"]
    end

    subgraph "Prediction"
        TF["TensorFlow Model<br/>Neural network"]
        GPT["OpenAI GPT<br/>(optional)"]
        Ensemble["Ensemble<br/>Weighted average"]
    end

    subgraph "Output"
        Est["Estimation<br/>points, confidence,<br/>reasoning, factors"]
    end

    Task --> NLP --> Ensemble
    Task --> Meta --> Ensemble
    NLP --> TF --> Ensemble
    Task -.->|if API key| GPT -.-> Ensemble
    Ensemble --> Est
```

### Genetic Algorithm Sprint Planner

```mermaid
graph TB
    subgraph "Initialization"
        Backlog["Fetch Backlog Tasks"]
        Capacity["Get Velocity Prediction"]
        Init["Generate Initial Population<br/>50 random solutions"]
    end

    subgraph "Evolution Loop (100 generations)"
        Fitness["Evaluate Fitness<br/>priority score + constraints"]
        Selection["Tournament Selection"]
        Crossover["Single-Point Crossover<br/>rate: 0.7"]
        Mutation["Bit-Flip Mutation<br/>rate: 0.1"]
        Elitism["Preserve Top 5"]
        NextGen["Next Generation"]
    end

    subgraph "Output"
        Best["Best Solution"]
        Plan["Sprint Plan<br/>tasks, order, warnings"]
    end

    Backlog --> Init
    Capacity --> Init
    Init --> Fitness
    Fitness --> Selection --> Crossover --> Mutation --> Elitism --> NextGen
    NextGen -->|repeat| Fitness
    NextGen -->|generation 100| Best --> Plan
```

### Fitness Function

The genetic algorithm's fitness function evaluates each candidate sprint plan:

```
fitness(plan) = Σ(task.priorityScore × task.storyPoints)
              - penaltyOvercommit(totalPoints, capacity)
              - penaltyDependency(unmetDependencies)
              + bonusBalance(workloadVariance)
```

| Component | Weight | Description |
|---|---|---|
| Priority Value | +1.0 | Sum of priority scores of included tasks |
| Overcommit Penalty | -5.0 per point over | Heavy penalty for exceeding capacity |
| Dependency Penalty | -3.0 per violation | Penalty for including tasks with unmet dependencies |
| Balance Bonus | +1.0 | Reward for even workload distribution across team members |

---

## Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    User {
        string id PK
        string email UK
        string name
        string passwordHash
        enum role
        string avatarUrl
        string teamId FK
        datetime createdAt
        datetime updatedAt
    }

    Team {
        string id PK
        string name
        string description
        float averageVelocity
        datetime createdAt
        datetime updatedAt
    }

    Project {
        string id PK
        string name
        string description
        enum status
        string teamId FK
        datetime createdAt
        datetime updatedAt
    }

    Sprint {
        string id PK
        string name
        string goal
        enum status
        string projectId FK
        datetime startDate
        datetime endDate
        int plannedVelocity
        int actualVelocity
        datetime createdAt
        datetime updatedAt
    }

    Task {
        string id PK
        string title
        string description
        enum status
        enum priority
        enum complexity
        int storyPoints
        float estimatedHours
        float actualHours
        enum riskLevel
        string sprintId FK
        string projectId FK
        string assigneeId FK
        string[] dependencies
        string[] labels
        datetime createdAt
        datetime updatedAt
    }

    Estimation {
        string id PK
        string taskId FK
        int suggestedPoints
        float confidence
        string reasoning
        enum complexity
        enum riskLevel
        json factors
        string model
        datetime generatedAt
    }

    VelocityRecord {
        string id PK
        string teamId FK
        string sprintId FK
        int planned
        int actual
        float completionRate
        datetime recordedAt
    }

    Team ||--o{ User : "has members"
    Team ||--o{ Project : "owns"
    Project ||--o{ Sprint : "contains"
    Project ||--o{ Task : "has"
    Sprint ||--o{ Task : "includes"
    User ||--o{ Task : "assigned to"
    Task ||--o{ Estimation : "has"
    Team ||--o{ VelocityRecord : "tracks"
    Sprint ||--o| VelocityRecord : "produces"
```

### Key Relationships

| Relationship | Type | Description |
|---|---|---|
| Team → Users | One-to-Many | A team has many members |
| Team → Projects | One-to-Many | A team owns multiple projects |
| Project → Sprints | One-to-Many | A project contains multiple sprints |
| Sprint → Tasks | One-to-Many | A sprint includes tasks from the project backlog |
| Project → Tasks | One-to-Many | All tasks belong to a project (even when unassigned to a sprint) |
| User → Tasks | One-to-Many | A developer can be assigned multiple tasks |
| Task → Estimations | One-to-Many | A task can have multiple AI estimations over time |
| Team → VelocityRecords | One-to-Many | Velocity is tracked per team per completed sprint |

---

## Data Flow Diagrams

### Sprint Planning Flow

```mermaid
sequenceDiagram
    participant M as Manager
    participant FE as Frontend
    participant API as Backend API
    participant AI as AI Engine
    participant DB as Database

    M->>FE: Click "Generate Sprint Plan"
    FE->>API: POST /api/ai/plan
    API->>DB: Fetch backlog tasks
    DB-->>API: Task list
    API->>AI: Generate velocity prediction
    AI->>DB: Fetch historical velocity
    DB-->>AI: Velocity records
    AI-->>API: Predicted velocity: 34 pts
    API->>AI: Run genetic algorithm
    Note over AI: 100 generations × 50 population
    AI-->>API: Optimal task selection
    API->>DB: Fetch full task details
    DB-->>API: Task objects
    API-->>FE: Sprint plan with warnings
    FE-->>M: Display recommended tasks
    M->>FE: Approve / modify plan
    FE->>API: PATCH /api/sprints/:id (assign tasks)
    API->>DB: Update sprint tasks
    DB-->>API: Confirmed
    API-->>FE: Updated sprint
```

### Task Estimation Flow

```mermaid
sequenceDiagram
    participant D as Developer
    participant FE as Frontend
    participant API as Backend API
    participant TF as TensorFlow.js
    participant GPT as OpenAI (optional)
    participant DB as Database

    D->>FE: Click "Get AI Estimate"
    FE->>API: POST /api/ai/estimate
    API->>DB: Fetch task + historical data
    DB-->>API: Task + similar tasks
    API->>TF: Extract features + predict
    TF-->>API: Points: 8, Confidence: 0.79

    alt OpenAI key configured
        API->>GPT: Send task for analysis
        GPT-->>API: Points: 8, Reasoning: "..."
        Note over API: Ensemble: weighted average
    end

    API-->>FE: Estimation result
    FE-->>D: Show suggestion with confidence
    D->>FE: Accept / override points
    FE->>API: PATCH /api/tasks/:id
    API->>DB: Update story points
```

---

## Security Architecture

### JWT Authentication Flow

```mermaid
sequenceDiagram
    participant Client as Browser
    participant API as Backend
    participant DB as Database

    Note over Client, DB: Login Flow
    Client->>API: POST /auth/login {email, password}
    API->>DB: Find user by email
    DB-->>API: User record
    API->>API: Verify bcrypt hash
    API->>API: Sign JWT access token (7d)
    API->>API: Sign JWT refresh token (30d)
    API-->>Client: {accessToken, refreshToken, user}

    Note over Client, DB: Authenticated Request
    Client->>API: GET /api/tasks (Authorization: Bearer <token>)
    API->>API: Verify JWT signature
    API->>API: Check token expiration
    API->>API: Extract user ID + role
    API->>DB: Query with user context
    DB-->>API: Results
    API-->>Client: Response

    Note over Client, DB: Token Refresh
    Client->>API: POST /auth/refresh {refreshToken}
    API->>API: Verify refresh token
    API->>API: Sign new access token
    API->>API: Sign new refresh token (rotation)
    API-->>Client: {accessToken, refreshToken}
```

### Security Measures

| Measure | Implementation |
|---|---|
| **Password Hashing** | bcrypt with salt rounds = 12 |
| **JWT Signing** | HMAC-SHA256 with environment-specific secrets |
| **Token Rotation** | Refresh tokens are single-use (rotated on each refresh) |
| **RBAC** | Role-based middleware guards on every route |
| **Input Validation** | Zod schemas validate all request bodies |
| **SQL Injection** | Prisma parameterized queries (no raw SQL) |
| **XSS Prevention** | Helmet security headers, CSP |
| **Rate Limiting** | Per-IP rate limiting on auth endpoints |
| **CORS** | Strict origin whitelist |

---

## Deployment Architecture

### Docker Deployment

```mermaid
graph TB
    subgraph "Host Machine"
        subgraph "Docker Network: sprint_network"
            FE["Frontend Container<br/>Nginx Alpine<br/>Port 3000 → 80"]
            BE["Backend Container<br/>Node.js 20 Alpine<br/>Port 5000"]
            DB["PostgreSQL Container<br/>postgres:15-alpine<br/>Port 5432"]
        end

        subgraph "Volumes"
            PGData["postgres_data<br/>Database files"]
            MLModels["backend_models<br/>TensorFlow models"]
        end
    end

    Internet["☁️ Internet / User"] -->|":3000"| FE
    FE -->|"/api/*"| BE
    BE --> DB
    DB --- PGData
    BE --- MLModels
```

### Container Specifications

| Container | Base Image | Size (approx.) | Resources |
|---|---|---|---|
| Frontend | `nginx:alpine` | ~25 MB | 128 MB RAM |
| Backend | `node:20-alpine` | ~180 MB | 512 MB RAM |
| PostgreSQL | `postgres:15-alpine` | ~80 MB | 256 MB RAM |

### Health Checks

| Service | Endpoint / Command | Interval | Retries |
|---|---|---|---|
| PostgreSQL | `pg_isready -U postgres` | 10s | 5 |
| Backend | `GET /api/health` | 30s | 3 |
| Frontend | `wget --spider http://localhost:80/` | 30s | 3 |

### Production Recommendations

1. **Use managed PostgreSQL** (AWS RDS, GCP Cloud SQL, etc.) instead of the containerized database.
2. **Set unique JWT secrets** — generate with `openssl rand -base64 64`.
3. **Enable HTTPS** — add TLS termination via a reverse proxy or load balancer in front of Nginx.
4. **Add monitoring** — integrate Prometheus metrics and Grafana dashboards.
5. **Log aggregation** — ship logs to ELK stack, Datadog, or CloudWatch.
6. **Backup strategy** — automated daily PostgreSQL backups with point-in-time recovery.
7. **CI/CD pipeline** — GitHub Actions for build → test → deploy on every merge to `main`.
