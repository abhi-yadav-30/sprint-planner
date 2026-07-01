# 📡 API Documentation

> AI Sprint Planning Assistant — REST API Reference

**Base URL:** `http://localhost:5000/api`

---

## Table of Contents

- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [Pagination](#pagination)
- [Auth Endpoints](#auth-endpoints)
- [User Endpoints](#user-endpoints)
- [Team Endpoints](#team-endpoints)
- [Project Endpoints](#project-endpoints)
- [Sprint Endpoints](#sprint-endpoints)
- [Task Endpoints](#task-endpoints)
- [AI Engine Endpoints](#ai-engine-endpoints)
- [Dashboard Endpoints](#dashboard-endpoints)

---

## Authentication

All endpoints except `POST /auth/login` and `POST /auth/register` require a valid JWT access token.

Include the token in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

Tokens expire based on the `JWT_EXPIRES_IN` configuration (default: 7 days). Use the refresh endpoint to obtain a new access token.

### Role-Based Access

| Role | Permissions |
|---|---|
| `ADMIN` | Full access to all resources |
| `MANAGER` | Manage projects, sprints, tasks, and team members |
| `DEVELOPER` | View projects, manage assigned tasks, view AI estimations |
| `VIEWER` | Read-only access to all resources |

---

## Error Handling

All errors follow a consistent format:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": {
    "title": ["Title must be at least 2 characters"]
  },
  "timestamp": "2026-06-02T10:00:00.000Z",
  "path": "/api/tasks"
}
```

### HTTP Status Codes

| Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Created |
| `204` | No Content (successful deletion) |
| `400` | Bad Request — validation error |
| `401` | Unauthorized — missing or invalid token |
| `403` | Forbidden — insufficient permissions |
| `404` | Not Found |
| `409` | Conflict — duplicate resource |
| `429` | Too Many Requests — rate limited |
| `500` | Internal Server Error |

---

## Pagination

List endpoints support pagination via query parameters:

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | `number` | `1` | Page number (1-indexed) |
| `perPage` | `number` | `20` | Items per page (max: 100) |
| `sortBy` | `string` | `createdAt` | Field to sort by |
| `sortOrder` | `string` | `desc` | Sort direction (`asc` / `desc`) |

### Paginated Response Format

```json
{
  "data": [ ... ],
  "meta": {
    "total": 142,
    "page": 1,
    "perPage": 20,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

## Auth Endpoints

### `POST /api/auth/register`

Register a new user account.

**Request Body:**

```json
{
  "name": "Jane Developer",
  "email": "jane@example.com",
  "password": "securePassword123"
}
```

**Response `201 Created`:**

```json
{
  "user": {
    "id": "clx1abc2d0001abcdefghij",
    "email": "jane@example.com",
    "name": "Jane Developer",
    "role": "DEVELOPER",
    "createdAt": "2026-06-02T10:00:00.000Z",
    "updatedAt": "2026-06-02T10:00:00.000Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 604800
}
```

---

### `POST /api/auth/login`

Authenticate and obtain tokens.

**Request Body:**

```json
{
  "email": "jane@example.com",
  "password": "securePassword123"
}
```

**Response `200 OK`:**

```json
{
  "user": {
    "id": "clx1abc2d0001abcdefghij",
    "email": "jane@example.com",
    "name": "Jane Developer",
    "role": "DEVELOPER",
    "teamId": "clx1team001abcdefghij",
    "createdAt": "2026-06-02T10:00:00.000Z",
    "updatedAt": "2026-06-02T10:00:00.000Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 604800
}
```

**Error `401 Unauthorized`:**

```json
{
  "statusCode": 401,
  "error": "Unauthorized",
  "message": "Invalid email or password",
  "timestamp": "2026-06-02T10:00:00.000Z",
  "path": "/api/auth/login"
}
```

---

### `POST /api/auth/refresh`

Refresh an expired access token.

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response `200 OK`:**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 604800
}
```

---

### `POST /api/auth/logout`

Invalidate the current refresh token. 🔒 **Requires authentication.**

**Response `204 No Content`**

---

## User Endpoints

### `GET /api/users/me`

Get the currently authenticated user. 🔒 **Requires authentication.**

**Response `200 OK`:**

```json
{
  "id": "clx1abc2d0001abcdefghij",
  "email": "jane@example.com",
  "name": "Jane Developer",
  "role": "DEVELOPER",
  "teamId": "clx1team001abcdefghij",
  "team": {
    "id": "clx1team001abcdefghij",
    "name": "Frontend Squad"
  },
  "createdAt": "2026-06-02T10:00:00.000Z",
  "updatedAt": "2026-06-02T10:00:00.000Z"
}
```

---

### `PATCH /api/users/me`

Update current user profile. 🔒 **Requires authentication.**

**Request Body:**

```json
{
  "name": "Jane Senior Developer",
  "avatarUrl": "https://example.com/avatars/jane.jpg"
}
```

**Response `200 OK`:** Updated user object.

---

### `GET /api/users`

List all users. 🔒 **Requires `ADMIN` or `MANAGER` role.**

**Query Parameters:** Standard pagination + `role` filter, `teamId` filter.

**Response `200 OK`:** Paginated list of users.

---

## Team Endpoints

### `GET /api/teams`

List all teams. 🔒 **Requires authentication.**

**Response `200 OK`:**

```json
{
  "data": [
    {
      "id": "clx1team001abcdefghij",
      "name": "Frontend Squad",
      "description": "React and UI specialists",
      "averageVelocity": 34,
      "members": [
        { "id": "clx1abc2d0001abcdefghij", "name": "Jane Developer" }
      ],
      "createdAt": "2026-06-02T10:00:00.000Z",
      "updatedAt": "2026-06-02T10:00:00.000Z"
    }
  ],
  "meta": { "total": 3, "page": 1, "perPage": 20, "totalPages": 1, "hasNextPage": false, "hasPreviousPage": false }
}
```

---

### `POST /api/teams`

Create a new team. 🔒 **Requires `ADMIN` or `MANAGER` role.**

**Request Body:**

```json
{
  "name": "Backend Engineering",
  "description": "Node.js and database specialists"
}
```

**Response `201 Created`:** Created team object.

---

### `GET /api/teams/:id`

Get team details including members and velocity. 🔒 **Requires authentication.**

---

### `PATCH /api/teams/:id`

Update a team. 🔒 **Requires `ADMIN` or `MANAGER` role.**

---

### `POST /api/teams/:id/members`

Add a user to a team. 🔒 **Requires `ADMIN` or `MANAGER` role.**

**Request Body:**

```json
{
  "userId": "clx1abc2d0001abcdefghij"
}
```

---

### `DELETE /api/teams/:id/members/:userId`

Remove a user from a team. 🔒 **Requires `ADMIN` or `MANAGER` role.**

---

## Project Endpoints

### `GET /api/projects`

List projects for the authenticated user's team. 🔒 **Requires authentication.**

**Query Parameters:**

| Parameter | Type | Description |
|---|---|---|
| `status` | `string` | Filter by status: `ACTIVE`, `PAUSED`, `COMPLETED`, `ARCHIVED` |
| `teamId` | `string` | Filter by team |
| `search` | `string` | Search in name and description |

**Response `200 OK`:** Paginated list of projects.

---

### `POST /api/projects`

Create a new project. 🔒 **Requires `ADMIN` or `MANAGER` role.**

**Request Body:**

```json
{
  "name": "Customer Portal Redesign",
  "description": "Complete overhaul of the customer-facing portal with modern UX",
  "teamId": "clx1team001abcdefghij"
}
```

**Response `201 Created`:**

```json
{
  "id": "clx1proj001abcdefghij",
  "name": "Customer Portal Redesign",
  "description": "Complete overhaul of the customer-facing portal with modern UX",
  "status": "ACTIVE",
  "teamId": "clx1team001abcdefghij",
  "createdAt": "2026-06-02T10:00:00.000Z",
  "updatedAt": "2026-06-02T10:00:00.000Z"
}
```

---

### `GET /api/projects/:id`

Get project details with sprints. 🔒 **Requires authentication.**

---

### `PATCH /api/projects/:id`

Update a project. 🔒 **Requires `ADMIN` or `MANAGER` role.**

**Request Body:**

```json
{
  "status": "PAUSED",
  "description": "Updated description"
}
```

---

### `DELETE /api/projects/:id`

Delete a project and all associated sprints/tasks. 🔒 **Requires `ADMIN` role.**

---

## Sprint Endpoints

### `GET /api/sprints`

List sprints. 🔒 **Requires authentication.**

**Query Parameters:**

| Parameter | Type | Description |
|---|---|---|
| `projectId` | `string` | **Required.** Filter by project |
| `status` | `string` | Filter by status: `PLANNING`, `ACTIVE`, `COMPLETED`, `CANCELLED` |

---

### `POST /api/sprints`

Create a new sprint. 🔒 **Requires `ADMIN` or `MANAGER` role.**

**Request Body:**

```json
{
  "name": "Sprint 14",
  "goal": "Complete checkout flow and payment integration",
  "projectId": "clx1proj001abcdefghij",
  "startDate": "2026-06-09T00:00:00.000Z",
  "endDate": "2026-06-23T00:00:00.000Z",
  "plannedVelocity": 34
}
```

**Response `201 Created`:**

```json
{
  "id": "clx1sprint001abcdefgh",
  "name": "Sprint 14",
  "goal": "Complete checkout flow and payment integration",
  "status": "PLANNING",
  "projectId": "clx1proj001abcdefghij",
  "startDate": "2026-06-09T00:00:00.000Z",
  "endDate": "2026-06-23T00:00:00.000Z",
  "plannedVelocity": 34,
  "actualVelocity": null,
  "tasks": [],
  "createdAt": "2026-06-02T10:00:00.000Z",
  "updatedAt": "2026-06-02T10:00:00.000Z"
}
```

---

### `GET /api/sprints/:id`

Get sprint details with tasks. 🔒 **Requires authentication.**

---

### `PATCH /api/sprints/:id`

Update a sprint. 🔒 **Requires `ADMIN` or `MANAGER` role.**

---

### `POST /api/sprints/:id/start`

Transition sprint from `PLANNING` → `ACTIVE`. 🔒 **Requires `ADMIN` or `MANAGER` role.**

---

### `POST /api/sprints/:id/complete`

Transition sprint from `ACTIVE` → `COMPLETED`. Calculates actual velocity. 🔒 **Requires `ADMIN` or `MANAGER` role.**

**Response `200 OK`:**

```json
{
  "id": "clx1sprint001abcdefgh",
  "status": "COMPLETED",
  "actualVelocity": 31,
  "tasks": [ ... ]
}
```

---

## Task Endpoints

### `GET /api/tasks`

List tasks. 🔒 **Requires authentication.**

**Query Parameters:**

| Parameter | Type | Description |
|---|---|---|
| `projectId` | `string` | Filter by project |
| `sprintId` | `string` | Filter by sprint |
| `status` | `string` | Filter by status |
| `priority` | `string` | Filter by priority |
| `assigneeId` | `string` | Filter by assignee |
| `labels` | `string` | Comma-separated label filter |
| `search` | `string` | Search in title and description |

---

### `POST /api/tasks`

Create a new task. 🔒 **Requires authentication.**

**Request Body:**

```json
{
  "title": "Implement Stripe payment webhook handler",
  "description": "Handle payment_intent.succeeded and payment_intent.failed events from Stripe. Update order status accordingly. Include idempotency checks.",
  "priority": "HIGH",
  "complexity": "L",
  "projectId": "clx1proj001abcdefghij",
  "sprintId": "clx1sprint001abcdefgh",
  "assigneeId": "clx1abc2d0001abcdefghij",
  "dependencies": ["clx1task001stripe_setup"],
  "labels": ["payments", "backend", "integration"]
}
```

**Response `201 Created`:**

```json
{
  "id": "clx1task002webhook",
  "title": "Implement Stripe payment webhook handler",
  "description": "Handle payment_intent.succeeded and payment_intent.failed events...",
  "status": "BACKLOG",
  "priority": "HIGH",
  "complexity": "L",
  "storyPoints": null,
  "estimatedHours": null,
  "actualHours": null,
  "riskLevel": "LOW",
  "projectId": "clx1proj001abcdefghij",
  "sprintId": "clx1sprint001abcdefgh",
  "assigneeId": "clx1abc2d0001abcdefghij",
  "dependencies": ["clx1task001stripe_setup"],
  "labels": ["payments", "backend", "integration"],
  "createdAt": "2026-06-02T10:00:00.000Z",
  "updatedAt": "2026-06-02T10:00:00.000Z"
}
```

---

### `GET /api/tasks/:id`

Get task details. 🔒 **Requires authentication.**

---

### `PATCH /api/tasks/:id`

Update a task. 🔒 **Requires authentication (own tasks or MANAGER+).**

**Request Body (all fields optional):**

```json
{
  "status": "IN_PROGRESS",
  "storyPoints": 8,
  "estimatedHours": 24,
  "assigneeId": "clx1abc2d0001abcdefghij"
}
```

---

### `DELETE /api/tasks/:id`

Delete a task. 🔒 **Requires `ADMIN` or `MANAGER` role.**

---

### `POST /api/tasks/:id/move`

Move a task to a different sprint. 🔒 **Requires `ADMIN` or `MANAGER` role.**

**Request Body:**

```json
{
  "sprintId": "clx1sprint002nextone"
}
```

---

## AI Engine Endpoints

### `POST /api/ai/estimate`

Generate an AI estimation for a task. 🔒 **Requires authentication.**

**Request Body:**

```json
{
  "taskId": "clx1task002webhook",
  "useOpenAI": false
}
```

**Response `200 OK`:**

```json
{
  "taskId": "clx1task002webhook",
  "suggestedPoints": 8,
  "confidence": 0.82,
  "reasoning": "This task involves webhook integration with an external payment provider (Stripe). Based on similar past tasks involving third-party API integrations with event handling and idempotency requirements, the complexity is L-tier. Historical data shows L-complexity integration tasks average 7.6 story points.",
  "complexity": "L",
  "riskLevel": "MEDIUM",
  "factors": [
    {
      "name": "Third-party Integration",
      "impact": 0.3,
      "description": "External API dependency increases complexity and testing burden"
    },
    {
      "name": "Error Handling",
      "impact": 0.2,
      "description": "Idempotency and failure recovery add significant edge cases"
    },
    {
      "name": "Historical Similarity",
      "impact": 0.5,
      "description": "3 similar webhook tasks completed in previous sprints averaged 7.6 points"
    }
  ],
  "model": "tensorflow-local",
  "generatedAt": "2026-06-02T10:05:00.000Z"
}
```

---

### `POST /api/ai/plan`

Generate an optimal sprint plan using the genetic algorithm. 🔒 **Requires `MANAGER` or `ADMIN` role.**

**Request Body:**

```json
{
  "sprintId": "clx1sprint001abcdefgh",
  "projectId": "clx1proj001abcdefghij",
  "maxPoints": 34,
  "priorities": {
    "importance": 0.4,
    "urgency": 0.3,
    "timeCriticality": 0.2,
    "effort": 0.1
  },
  "excludeTaskIds": ["clx1task_deferred001"]
}
```

**Response `200 OK`:**

```json
{
  "sprintId": "clx1sprint001abcdefgh",
  "recommendedTasks": [
    {
      "taskId": "clx1task002webhook",
      "task": { "id": "clx1task002webhook", "title": "Implement Stripe payment webhook handler", "..." : "..." },
      "priorityScore": 0.87,
      "assigneeId": "clx1abc2d0001abcdefghij",
      "reason": "High priority integration task with satisfied dependencies",
      "order": 1
    },
    {
      "taskId": "clx1task003checkout",
      "task": { "id": "clx1task003checkout", "title": "Build checkout page UI", "..." : "..." },
      "priorityScore": 0.74,
      "assigneeId": "clx1def4e0002abcdefghij",
      "reason": "Critical path item for sprint goal",
      "order": 2
    }
  ],
  "totalPoints": 31,
  "capacityUsed": 0.91,
  "capacityAvailable": 34,
  "overcommitRisk": "LOW",
  "balanceScore": 0.85,
  "warnings": [
    {
      "type": "DEPENDENCY",
      "severity": "MEDIUM",
      "message": "Task 'Build checkout page UI' depends on 'Setup Stripe SDK' which is not yet completed",
      "affectedTaskIds": ["clx1task003checkout", "clx1task001stripe_setup"]
    }
  ],
  "optimizationMethod": "GENETIC_ALGORITHM",
  "generatedAt": "2026-06-02T10:06:00.000Z"
}
```

---

### `GET /api/ai/velocity/:teamId`

Get velocity prediction for a team. 🔒 **Requires authentication.**

**Response `200 OK`:**

```json
{
  "teamId": "clx1team001abcdefghij",
  "predictedVelocity": 34,
  "confidence": 0.78,
  "range": {
    "low": 28,
    "high": 39
  },
  "trend": "STABLE",
  "factors": [
    {
      "name": "Historical Average",
      "impact": 0.6,
      "description": "6-sprint weighted average: 33.5 points"
    },
    {
      "name": "Team Stability",
      "impact": 0.3,
      "description": "No team composition changes detected"
    },
    {
      "name": "Safety Factor",
      "impact": 0.1,
      "description": "Applied 0.85 safety factor to raw prediction"
    }
  ],
  "historicalData": [
    { "sprintId": "s9", "sprintName": "Sprint 9", "planned": 35, "actual": 32, "completionRate": 0.91 },
    { "sprintId": "s10", "sprintName": "Sprint 10", "planned": 32, "actual": 30, "completionRate": 0.94 },
    { "sprintId": "s11", "sprintName": "Sprint 11", "planned": 34, "actual": 35, "completionRate": 1.03 },
    { "sprintId": "s12", "sprintName": "Sprint 12", "planned": 36, "actual": 33, "completionRate": 0.92 },
    { "sprintId": "s13", "sprintName": "Sprint 13", "planned": 34, "actual": 34, "completionRate": 1.00 },
    { "sprintId": "s14", "sprintName": "Sprint 14", "planned": 35, "actual": 36, "completionRate": 1.03 }
  ],
  "generatedAt": "2026-06-02T10:07:00.000Z"
}
```

---

### `POST /api/ai/estimate/batch`

Estimate multiple tasks at once. 🔒 **Requires authentication.**

**Request Body:**

```json
{
  "taskIds": ["clx1task002webhook", "clx1task003checkout", "clx1task004tests"],
  "useOpenAI": false
}
```

**Response `200 OK`:** Array of `Estimation` objects.

---

## Dashboard Endpoints

### `GET /api/dashboard/summary`

Get dashboard analytics for the current user. 🔒 **Requires authentication.**

**Response `200 OK`:**

```json
{
  "activeProjects": 3,
  "activeSprints": 2,
  "totalTasks": 47,
  "completedTasks": 31,
  "teamVelocity": 34,
  "velocityTrend": "STABLE",
  "upcomingDeadlines": [
    {
      "id": "clx1sprint001abcdefgh",
      "title": "Sprint 14",
      "dueDate": "2026-06-23T00:00:00.000Z",
      "type": "SPRINT",
      "status": "ACTIVE"
    }
  ],
  "recentActivity": [
    {
      "id": "act001",
      "userId": "clx1abc2d0001abcdefghij",
      "userName": "Jane Developer",
      "action": "moved task to IN_REVIEW",
      "target": "Implement Stripe webhook",
      "targetId": "clx1task002webhook",
      "timestamp": "2026-06-02T09:30:00.000Z"
    }
  ]
}
```

---

### `GET /api/dashboard/burndown/:sprintId`

Get burndown chart data for a sprint. 🔒 **Requires authentication.**

**Response `200 OK`:**

```json
{
  "sprintId": "clx1sprint001abcdefgh",
  "ideal": [
    { "date": "2026-06-09", "points": 34 },
    { "date": "2026-06-10", "points": 30.6 },
    { "date": "2026-06-11", "points": 27.2 }
  ],
  "actual": [
    { "date": "2026-06-09", "points": 34 },
    { "date": "2026-06-10", "points": 32 },
    { "date": "2026-06-11", "points": 27 }
  ]
}
```

---

### `GET /api/health`

Health check endpoint. **No authentication required.**

**Response `200 OK`:**

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 86400,
  "database": "connected",
  "aiModel": "loaded",
  "timestamp": "2026-06-02T10:00:00.000Z"
}
```
