<div align="center">

# 🚀 AI Sprint Planning Assistant

**Intelligent sprint planning powered by machine learning and genetic algorithms.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Transform your sprint planning from guesswork into data-driven decisions. The AI engine learns from your team's historical performance to estimate story points, predict velocity, and generate optimal sprint plans automatically.

[Quick Start](#-quick-start) · [Features](#-features) · [API Docs](docs/api.md) · [Architecture](docs/architecture.md)

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI Story Point Estimation** | ML model analyzes task descriptions, complexity, and historical data to suggest accurate story points with confidence scores |
| 📈 **Velocity Prediction** | Predicts team velocity for upcoming sprints based on trends, seasonality, and team composition |
| 🧬 **Genetic Algorithm Sprint Planning** | Optimizes task selection using evolutionary algorithms to maximize value while respecting capacity |
| 📊 **Real-time Analytics Dashboard** | Interactive charts showing burndown, velocity trends, capacity utilization, and risk heatmaps |
| 🔐 **JWT Authentication** | Secure token-based auth with role-based access control (Admin, Manager, Developer, Viewer) |
| 👥 **Team Management** | Organize developers into teams, track individual and team performance metrics |
| 🏗️ **Project & Sprint Management** | Full lifecycle management for projects, sprints, and tasks with drag-and-drop boards |
| ⚡ **Dependency Tracking** | Visualize and manage task dependencies to prevent blocked work items |
| 🎯 **Priority Scoring Engine** | Weighted multi-factor scoring (importance, urgency, time-criticality, effort) |
| 🐳 **Docker Ready** | One-command deployment with Docker Compose |

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 18 | UI library with hooks and concurrent features |
| TypeScript 5 | Type-safe development |
| Vite | Build tool and dev server |
| Tailwind CSS | Utility-first styling |
| Zustand | Lightweight state management |
| React Query | Server state and caching |
| Recharts | Data visualization and charts |
| React Router v6 | Client-side routing |

### Backend

| Technology | Purpose |
|---|---|
| Node.js 20 | JavaScript runtime |
| Express | HTTP server framework |
| TypeScript 5 | Type-safe development |
| Prisma | ORM and database toolkit |
| PostgreSQL 15 | Relational database |
| JSON Web Tokens | Authentication |
| Zod | Request validation |
| TensorFlow.js | On-device ML inference |

### AI / ML

| Technology | Purpose |
|---|---|
| TensorFlow.js | Story point estimation model |
| Genetic Algorithm | Sprint plan optimization |
| OpenAI GPT-4o-mini | Enhanced estimations (optional) |

### Infrastructure

| Technology | Purpose |
|---|---|
| Docker | Containerization |
| Docker Compose | Multi-container orchestration |
| Nginx | Reverse proxy and static serving |
| GitHub Actions | CI/CD pipelines |

---

## 🏗️ Architecture Overview

```mermaid
graph TB
    subgraph Client
        FE[React SPA]
    end

    subgraph Docker
        NG[Nginx :80]
        BE[Express API :5000]
        DB[(PostgreSQL :5432)]
        ML[TensorFlow.js Models]
    end

    subgraph External
        OAI[OpenAI API]
    end

    FE -->|HTTP| NG
    NG -->|/api/*| BE
    NG -->|static| FE
    BE --> DB
    BE --> ML
    BE -.->|optional| OAI
```

---

## 📋 Prerequisites

| Requirement | Version | Required |
|---|---|---|
| Node.js | 20.x or later | ✅ Yes |
| npm | 10.x or later | ✅ Yes |
| PostgreSQL | 15.x or later | ✅ Yes (or use Docker) |
| Docker | 24.x or later | ❌ Optional |
| Docker Compose | 2.x or later | ❌ Optional |

---

## 🚀 Quick Start

### Option 1: Local Development

```bash
# 1. Clone the repository
git clone https://github.com/your-org/ai-sprint-planner.git
cd ai-sprint-planner

# 2. Install dependencies
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cd ..

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your database credentials and secrets

# 4. Set up the database
cd backend
npx prisma migrate dev --name init
npx prisma db seed
cd ..

# 5. Start development servers
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Open **http://localhost:5173** in your browser.

### Option 2: Docker (Recommended for production)

```bash
# 1. Clone and configure
git clone https://github.com/your-org/ai-sprint-planner.git
cd ai-sprint-planner
cp .env.example .env

# 2. Start everything
docker compose up -d --build

# 3. Verify services
docker compose ps
```

Open **http://localhost:3000** in your browser.

### Default Credentials (Seeded)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `password123` |
| Manager | `manager@example.com` | `password123` |
| Developer | `dev@example.com` | `password123` |

> ⚠️ **Change these immediately in production!**

---

## ⚙️ Environment Variables

| Variable | Default | Required | Description |
|---|---|---|---|
| `DATABASE_URL` | — | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | — | ✅ | Secret key for signing access tokens |
| `JWT_EXPIRES_IN` | `7d` | ❌ | Access token expiration |
| `JWT_REFRESH_SECRET` | — | ✅ | Secret key for signing refresh tokens |
| `JWT_REFRESH_EXPIRES_IN` | `30d` | ❌ | Refresh token expiration |
| `PORT` | `5000` | ❌ | Backend server port |
| `NODE_ENV` | `development` | ❌ | Environment (`development` / `production`) |
| `CORS_ORIGIN` | `http://localhost:5173` | ❌ | Allowed CORS origin |
| `OPENAI_API_KEY` | — | ❌ | OpenAI API key for enhanced AI features |
| `OPENAI_MODEL` | `gpt-4o-mini` | ❌ | OpenAI model identifier |
| `OPENAI_MAX_RPM` | `60` | ❌ | Max OpenAI requests per minute |
| `TF_MODEL_PATH` | `./models` | ❌ | Path to TensorFlow saved models |
| `VITE_API_URL` | `http://localhost:5000/api` | ❌ | API URL for frontend (build-time) |

---

## 📡 API Overview

The backend exposes a RESTful API. Full documentation: **[docs/api.md](docs/api.md)**

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate user |
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/refresh` | Refresh access token |
| `GET` | `/api/projects` | List projects |
| `POST` | `/api/projects` | Create project |
| `GET` | `/api/sprints` | List sprints |
| `POST` | `/api/sprints` | Create sprint |
| `GET` | `/api/tasks` | List tasks |
| `POST` | `/api/tasks` | Create task |
| `PATCH` | `/api/tasks/:id` | Update task |
| `POST` | `/api/ai/estimate` | Get AI estimation |
| `POST` | `/api/ai/plan` | Generate sprint plan |
| `GET` | `/api/ai/velocity/:teamId` | Get velocity prediction |
| `GET` | `/api/dashboard/summary` | Dashboard analytics |

---

## 📁 Project Structure

```
ai-sprint-planner/
├── frontend/                  # React SPA (Vite + TypeScript)
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── features/          # Feature modules (auth, sprint, task, ai)
│   │   ├── hooks/             # Custom React hooks
│   │   ├── pages/             # Page-level components
│   │   ├── services/          # API client layer
│   │   ├── stores/            # Zustand state stores
│   │   ├── utils/             # Utility functions
│   │   ├── App.tsx            # Root component
│   │   └── main.tsx           # Entry point
│   ├── public/                # Static assets
│   ├── index.html             # HTML template
│   └── vite.config.ts         # Vite configuration
│
├── backend/                   # Express API (TypeScript)
│   ├── src/
│   │   ├── controllers/       # Request handlers
│   │   ├── services/          # Business logic
│   │   ├── repositories/      # Data access layer
│   │   ├── middleware/        # Auth, validation, error handling
│   │   ├── routes/            # Express route definitions
│   │   ├── ai/               # AI/ML engine
│   │   │   ├── estimator.ts   # Story point estimation
│   │   │   ├── velocity.ts    # Velocity prediction
│   │   │   ├── planner.ts     # Sprint plan generator (GA)
│   │   │   └── openai.ts      # OpenAI integration
│   │   ├── utils/             # Utility functions
│   │   └── index.ts           # Server entry point
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   ├── seed.ts            # Seed data
│   │   └── migrations/        # Database migrations
│   └── tsconfig.json          # TypeScript config
│
├── shared/                    # Shared code (frontend + backend)
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces & enums
│   └── constants/
│       └── index.ts           # Shared constants & config
│
├── docker/                    # Docker configuration
│   ├── frontend.Dockerfile    # Frontend multi-stage build
│   ├── backend.Dockerfile     # Backend multi-stage build
│   └── nginx.conf             # Nginx reverse proxy config
│
├── docs/                      # Documentation
│   ├── api.md                 # API reference
│   └── architecture.md        # Architecture documentation
│
├── models/                    # TensorFlow.js saved models (git-ignored)
├── docker-compose.yml         # Docker Compose orchestration
├── .env.example               # Environment variable template
├── .gitignore                 # Git ignore rules
└── README.md                  # This file
```

---

## 🤖 AI & ML Features

### Story Point Estimation

The estimation engine uses a hybrid approach:

1. **TensorFlow.js Model** — A trained neural network analyzes task features (description keywords, complexity, historical patterns) to predict story points.
2. **OpenAI Enhancement** (optional) — When an API key is configured, GPT-4o-mini provides natural language reasoning and cross-validates the ML prediction.
3. **Confidence Score** — Each estimation includes a 0–1 confidence score. Scores above 0.7 are considered reliable.

### Velocity Prediction

Uses weighted moving average with trend analysis over the last 6 sprints. Accounts for:
- Team composition changes
- Seasonal patterns
- Sprint-over-sprint trend (increasing / stable / decreasing)
- Safety factor (85% of raw prediction) to avoid overcommitment

### Genetic Algorithm Sprint Planning

The planner uses evolutionary optimization to select the best subset of backlog tasks:

| Parameter | Value | Description |
|---|---|---|
| Population Size | 50 | Candidate solutions per generation |
| Generations | 100 | Evolutionary iterations |
| Mutation Rate | 0.1 | Gene flip probability |
| Crossover Rate | 0.7 | Parent recombination probability |
| Elitism Count | 5 | Top solutions carried forward |

**Fitness function** maximizes:
- Total priority score of selected tasks
- Dependency satisfaction (all prerequisites included)
- Workload balance across team members

**Constraints**:
- Total story points ≤ predicted velocity × safety factor
- No circular dependencies
- Skill matching (when assignee data is available)

---

## 🖼️ Screenshots

> Screenshots will be added after the UI is complete.

| View | Description |
|---|---|
| Dashboard | Analytics overview with velocity charts and sprint health |
| Sprint Board | Kanban-style task board with drag-and-drop |
| AI Estimation | Story point suggestions with confidence indicators |
| Sprint Planner | AI-generated optimal sprint plan with warnings |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Development Guidelines

- Write TypeScript for all new code
- Follow existing code style (ESLint + Prettier configured)
- Add tests for new features
- Update documentation for API changes
- Use conventional commit messages

---

## 📄 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ by the Sprint Planning Team

**[⬆ Back to Top](#-ai-sprint-planning-assistant)**

</div>
