# Simple Uptime Monitor

A lightweight full-stack uptime monitoring MVP.

This application allows a user to register URLs, periodically checks each URL, stores the HTTP status code, response time, timestamp, and displays the latest UP/DOWN status in a simple dashboard.

The project is intentionally kept simple as an MVP and can be started locally with a single Docker Compose command.

---

## Tech Stack

- Backend: Node.js, Express
- Frontend: React + Vite
- Database: SQLite
- Containerization: Docker Compose

---

## Repository Structure

```bash
.
├── backend
│   ├── Dockerfile
│   ├── package.json
│   └── src
│       ├── db.js
│       ├── index.js
│       └── monitor.js
├── frontend
│   ├── Dockerfile
│   ├── package.json
│   ├── index.html
│   └── src
│       ├── App.jsx
│       └── main.jsx
├── docker-compose.yml
├── README.md
├── AI_LOG.md
└── .gitignore
```

## Prerequisites

Before running this project locally, make sure the following tools are installed on your machine:

- Git
- Docker
- Docker Compose

Node.js and npm are **not required** on the host machine because all backend and frontend dependencies are installed inside Docker containers.

### Check Git

```bash
git --version
```

Expected example:

```text
git version 2.x.x
```

### Check Docker

```bash
docker --version
```

Expected example:

```text
Docker version 24.x.x
```

### Check Docker Compose

```bash
docker compose version
```

Expected example:

```text
Docker Compose version v2.x.x
```

---

## End-to-End Local Run Procedure

Follow these steps to run the application locally after cloning the GitHub repository.

### Step 1: Clone the Repository

```bash
git clone https://github.com/yashwanthcr7/epifi_assignment.git
cd epifi_assignment
```

### Step 2: Start the Application

Run the full application using Docker Compose:

```bash
docker compose up --build -d
```

This command builds and starts the complete application stack:

- Backend API container
- Frontend dashboard container
- SQLite database storage through Docker volume

### Step 3: Check Running Containers

```bash
docker ps
```

Expected containers:

```text
uptime-monitor-backend
uptime-monitor-frontend
```

### Step 4: Verify Backend Health

```bash
curl http://localhost:4000/health
```

Expected output:

```json
{
  "status": "backend-ok"
}
```

### Step 5: Open the Frontend Dashboard

Open this URL in your browser:

```text
http://localhost:5173
```

You should see the **Simple Uptime Monitor** dashboard.

---

## How to Test UP and DOWN Status from Browser

The engineering team can verify the application directly from the frontend dashboard.

### Test 1: Add a Healthy URL

In the dashboard input box, enter:

```text
https://example.com
```

Click:

```text
Add URL
```

Expected result in the dashboard:

```text
Status: UP
HTTP Code: 200
Response Time: visible in milliseconds
```

### Test 2: Add an Invalid or Unreachable URL

In the dashboard input box, enter:

```text
https://this-domain-should-not-exist-123456789.com
```

Click:

```text
Add URL
```

Expected result in the dashboard:

```text
Status: DOWN
HTTP Code: -
Error: DNS ENOTFOUND or timeout
```

This confirms the application can detect both working and broken URLs.

---

## How to Test UP and DOWN Status Using Curl

### Add a Healthy URL

```bash
curl -X POST http://localhost:4000/urls \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

### Add an Invalid or Unreachable URL

```bash
curl -X POST http://localhost:4000/urls \
  -H "Content-Type: application/json" \
  -d '{"url":"https://this-domain-should-not-exist-123456789.com"}'
```

### View Current URL Statuses

```bash
curl http://localhost:4000/urls
```

Example expected output:

```json
[
  {
    "url": "https://this-domain-should-not-exist-123456789.com",
    "status_code": null,
    "response_time_ms": 79,
    "is_up": false,
    "error": "getaddrinfo ENOTFOUND this-domain-should-not-exist-123456789.com"
  },
  {
    "url": "https://example.com",
    "status_code": 200,
    "response_time_ms": 12,
    "is_up": true,
    "error": null
  }
]
```

---

## Useful Docker Commands

### Start Application

```bash
docker compose up --build -d
```

### Check Running Containers

```bash
docker ps
```

### View Backend Logs

```bash
docker logs uptime-monitor-backend
```

### View Frontend Logs

```bash
docker logs uptime-monitor-frontend
```

### Restart Containers

```bash
docker compose restart
```

### Stop Application

```bash
docker compose down
```

### Stop Application and Remove Stored Data

```bash
docker compose down -v
```

> Note: `docker compose down -v` removes the Docker volume, so stored URL/check data will be deleted.

### Rebuild After Code Changes

```bash
docker compose down
docker compose up --build -d
```
