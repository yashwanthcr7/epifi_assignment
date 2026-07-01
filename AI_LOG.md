# AI Collaboration Log

## AI Tech Stack

I used ChatGPT as the main AI assistant for this assignment.

AI was used to help with:

- Planning the project structure
- Designing the backend API
- Generating the Node.js Express backend code
- Creating the SQLite database schema
- Writing the URL monitoring logic
- Generating the React frontend dashboard
- Creating the Dockerfiles and Docker Compose setup
- Debugging frontend and Docker-related issues
- Preparing the README and documentation

The main development and debugging flow was done through ChatGPT prompts and manual validation on my local/server environment.

---

## Prompts That Shipped It

### Backend Prompt

```text
Build a simple Node.js Express backend for an uptime monitor MVP.

Requirements:
- Add a URL using POST /urls
- Validate URL format
- Store URLs in SQLite
- Periodically check each URL every minute
- Store HTTP status code, response time, timestamp, and up/down result
- Mark 2xx and 3xx responses as UP
- Mark DNS errors, timeout, connection errors, or failed responses as DOWN
- Provide GET /urls to return each monitored URL with its latest check result
- Provide GET /urls/:id/checks to return recent checks
- Provide DELETE /urls/:id to remove a URL
- Keep the code simple and Docker-friendly.
```

### Frontend Prompt

```text
Create a simple React dashboard for an uptime monitor.

Requirements:
- Show a table of monitored URLs
- Show URL, status UP/DOWN, HTTP status code, response time, and last checked timestamp
- Add a form to register a new URL
- Delete a URL
- Refresh the list every 5 seconds
- Keep styling simple and functional
- Backend API is available at http://localhost:4000.
```

### Docker Compose Prompt

```text
Create a Docker Compose setup for a full-stack uptime monitor.

It has:
- Backend Node.js Express app on port 4000
- Frontend React Vite app on port 5173
- SQLite database file persisted using a Docker volume
- Both services should run with one command: docker compose up --build -d
Keep it simple for local evaluation.
```

### README Prompt

```text
Create a README.md for this uptime monitor assignment.

The README should include:
- Prerequisites
- One-line Docker Compose setup command
- End-to-end local run procedure
- How to test one healthy URL and one broken URL
- API endpoints
- Useful Docker commands
- Deployment sketch with AWS topology
- A small hypothetical Terraform snippet.
```

---

## Course Corrections

### Course Correction 1: Host Machine Did Not Have npm Installed

While creating the project on the server, the host machine did not have npm installed.

The command failed:

```bash
npm init -y
npm install express cors axios better-sqlite3 node-cron
```

Error:

```text
bash: npm: command not found
```

Instead of installing Node.js and npm directly on the host, I kept the project Docker-first.

I manually created the `package.json` files for backend and frontend, and allowed Docker to install all dependencies during image build.

This kept the project aligned with the requirement that the full application should run through Docker Compose.

---

### Course Correction 2: Docker Volume Mounting Issue

One generated Docker Compose idea mounted a named volume directly to `/app` inside the backend container:

```yaml
volumes:
  - backend-data:/app
```

This was not ideal because mounting a volume over `/app` can hide the application files copied into the Docker image.

I corrected the approach by only mounting a volume for the SQLite database directory:

```yaml
volumes:
  - backend-db:/app/data
```

Then I updated the SQLite database path to use:

```js
const db = new Database("/app/data/uptime.db");
```

This way, the application code stays inside the image, and only database data is persisted.

---

### Course Correction 3: Frontend Blank Page

After the containers started successfully, the frontend page was blank.

The browser console showed:

```text
Uncaught ReferenceError: React is not defined
```

The issue was that the React component used JSX, but the file only imported hooks:

```js
import { useEffect, useState } from "react";
```

I fixed it by importing React also:

```js
import React, { useEffect, useState } from "react";
```

After restarting the frontend container and refreshing the browser, the dashboard rendered successfully.

---

### Course Correction 4: Frontend API URL During Remote Testing

During testing from another machine, the frontend was initially configured with:

```text
VITE_API_BASE=http://localhost:4000
```

When opening the frontend using the server IP, the browser treated `localhost` as the user machine, not the remote server.

For server testing, I temporarily changed it to:

```text
VITE_API_BASE=http://10.62.8.82:4000
```

For the final GitHub submission, I changed it back to:

```text
VITE_API_BASE=http://localhost:4000
```

because the reviewer will clone the repo and run the application locally using:

```bash
docker compose up --build -d
```

and open:

```text
http://localhost:5173
```

---

## Final Verification

The application was verified with one healthy URL and one intentionally broken URL.

Healthy URL:

```text
https://example.com
```

Result:

```text
UP
HTTP 200
Response time displayed in milliseconds
```

Broken URL:

```text
https://this-domain-should-not-exist-123456789.com
```

Result:

```text
DOWN
DNS ENOTFOUND error
```

This confirmed that the backend monitoring logic and frontend dashboard correctly render both UP and DOWN states.
