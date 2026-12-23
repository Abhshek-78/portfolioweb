# Portfolio Web

A full-stack personal portfolio with public pages and an admin dashboard for
managing portfolio content. The frontend is a React/TypeScript single-page app;
the backend is an Express API backed by MongoDB.

## Features

- Portfolio home, projects, blog, and contact pages
- Admin login and protected content-management pages
- CRUD APIs for projects, skills, education, and experience
- Certificate management with images stored in MongoDB GridFS
- Portfolio profile and PDF resume management
- Optional Gemini-powered portfolio chat
- Resume PDFs stored in MongoDB GridFS

## Technology

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express, Mongoose, MongoDB
- **Optional service:** Google Gemini API

## Repository layout

```text
client/   React/Vite frontend
server/   Express API, MongoDB models, controllers, and routes
render.yaml
DEPLOYMENT.md
```

## Run locally

Use Node.js 22 or newer and npm. Start MongoDB locally or provide a MongoDB
Atlas connection string.

### 1. Configure and start the API

From the repository root:

```bash
cd server
npm ci
```

Create `server/.env` with the following settings. Replace placeholder values;
never commit secrets.

```dotenv
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/portfolio
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the API:

```bash
npm start
```

The API listens on port `3000` by default. It connects to MongoDB and runs the
legacy education seed migration when it starts.

### 2. Configure and start the frontend

In a second terminal, from the repository root:

```bash
cd client
npm ci
```

Create `client/.env`:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

Start Vite:

```bash
npm run dev
```

Open `http://localhost:5173`.

### 3. Create the first admin

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` temporarily in the server environment
or `server/.env`, then, from the `server` directory, run:

```bash
npm run create-admin
```

Remove those temporary variables after creating the account. The
`POST /api/auth/create-admin` endpoint is protected and is not the initial
account setup path.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | Server | Listening port; defaults to `3000` locally. |
| `NODE_ENV` | Server | Set to `production` when deployed. |
| `MONGODB_URI` | Server | MongoDB connection string. |
| `JWT_SECRET` | Server | Secret used to sign admin session tokens. |
| `CLIENT_URL` | Server | Allowed frontend origin(s); use exact origins, comma-separated if needed. |
| `GEMINI_API_KEY` | Server | Enables the AI chat endpoint. |
| `GEMINI_MODEL` | Server | Optional Gemini model; defaults to `gemini-3.5-flash-lite`. |
| `ADMIN_EMAIL` | Admin script | Email for the initial admin account. |
| `ADMIN_PASSWORD` | Admin script | Password for the initial admin account. |
| `VITE_API_URL` | Frontend | API base URL, normally ending in `/api`. |

Keep credentials out of source control. The admin session is an HTTP-only cookie;
production uses `SameSite=None; Secure` for the cross-site Vercel/Render setup.
The frontend sends credentials, and the API CORS allowlist must include the
frontend's exact origin.

## API endpoints

The local API base URL is `http://localhost:3000/api`. The API health check is
`GET /health` (outside the `/api` prefix); it returns `503` until MongoDB is
connected.

`Admin` means the request requires the admin session cookie. Public reads do
not require authentication.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Log in with `{ "email", "password" }`; sets the admin cookie. |
| `GET` | `/api/auth/me` | Admin | Return the current admin session. |
| `POST` | `/api/auth/logout` | Public | Clear the admin session cookie. |
| `POST` | `/api/auth/create-admin` | Admin | Create another admin account. |
| `GET` | `/api/profile` | Public | Read the portfolio profile. |
| `PUT` | `/api/profile` | Admin | Update the portfolio profile. |
| `GET` | `/api/projects` | Public | List projects. |
| `POST` | `/api/projects` | Admin | Create a project. |
| `PUT` | `/api/projects/:id` | Admin | Update a project. |
| `DELETE` | `/api/projects/:id` | Admin | Delete a project. |
| `GET` | `/api/skills` | Public | List skills. |
| `POST` | `/api/skills` | Admin | Create a skill. |
| `PUT` | `/api/skills/:id` | Admin | Update a skill. |
| `DELETE` | `/api/skills/:id` | Admin | Delete a skill. |
| `GET` | `/api/education` | Public | List education entries. |
| `POST` | `/api/education` | Admin | Create an education entry. |
| `PUT` | `/api/education/:id` | Admin | Update an education entry. |
| `DELETE` | `/api/education/:id` | Admin | Delete an education entry. |
| `GET` | `/api/experience` | Public | List experience entries. |
| `POST` | `/api/experience` | Admin | Create an experience entry. |
| `PUT` | `/api/experience/:id` | Admin | Update an experience entry. |
| `DELETE` | `/api/experience/:id` | Admin | Delete an experience entry. |
| `GET` | `/api/certificates` | Public | List certificates. |
| `GET` | `/api/certificates/:id/image` | Public | Stream the certificate image stored in MongoDB GridFS. |
| `POST` | `/api/certificates` | Admin | Create a certificate using multipart fields `title`, `issuer`, `issueDate`, `credentialUrl`, and image field `image` (JPEG, PNG or WebP; maximum 5 MB). |
| `PUT` | `/api/certificates/:id` | Admin | Update certificate details; optionally replace its `image` using multipart form data. |
| `DELETE` | `/api/certificates/:id` | Admin | Delete a certificate and its image from MongoDB GridFS. |
| `GET` | `/api/resume` | Public | Read resume metadata. |
| `GET` | `/api/resume/download` | Public | Download the current PDF resume. |
| `POST` | `/api/resume` | Admin | Upload a PDF in multipart field `resume` (maximum 10 MB). |
| `DELETE` | `/api/resume` | Admin | Delete the current resume. |
| `POST` | `/api/chat` | Public | Send `{ "message", "history" }` to the portfolio chat; limited to 10 requests per minute. |

JSON endpoints accept and return JSON unless noted. `:id` is a MongoDB document
ID. The API returns JSON responses with a `success` field for most operations.

## Checks

From `client/`:

```bash
npm run build
npm run lint
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Render, Vercel, environment-variable,
CORS, and initial-admin setup instructions.
