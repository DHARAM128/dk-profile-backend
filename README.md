# dk-profile-backend

Backend API for ThekaPro built with Express, TypeScript, and MongoDB (Mongoose).

## Prerequisites

- Node.js & npm
- A MongoDB instance (local MongoDB or MongoDB Atlas)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Configure the environment variables in `.env`:

| Variable | Description | Default / Example |
| --- | --- | --- |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Runtime environment (`development` / `production`) | `development` |
| `MONGODB_URI` | MongoDB connection string | Required |
| `CORS_ORIGIN` | Comma-separated allowed origins (defaults to `*` if unset) | `http://localhost:3000` |
| `JWT_SECRET` | Secret key used to sign JWT tokens | Required |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |

> **Note:** If using MongoDB Atlas, ensure your current IP address is whitelisted under **Network Access** in Atlas.

## Running Locally

- **Development mode** (watches `src/server.ts` with `tsx`):
  ```bash
  npm run dev
  ```

- **Production build & start** (compiles TypeScript to `dist/`):
  ```bash
  npm run build
  npm start
  ```

## API Endpoints

### Health
- `GET /api/health` — Server health check (public)

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate and receive a JWT Bearer token
- `GET /api/auth/me` — Get current authenticated user (requires `Authorization: Bearer <token>`)

### Projects (`/api/projects`)
All project routes require `Authorization: Bearer <token>`:
- `GET /api/projects` — List projects
- `POST /api/projects` — Create a project
- `GET /api/projects/:id` — Get a project by ID
- `PUT /api/projects/:id` — Update a project by ID
- `DELETE /api/projects/:id` — Delete a project by ID (requires `admin` role)
