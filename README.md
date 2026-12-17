# Flow Board

Flow Board is a collaborative project-management application built around organizations, Kanban boards, and cards. Teams can create organizations, invite members, create boards, and move cards through three workflow stages: **Up next**, **In progress**, and **Done**.

The repository is a small monorepo with independent frontend and backend applications:

```text
flow-board/
├── FE/                 # Vite + React frontend
│   ├── src/app/        # Public pages and authenticated workspace routes
│   ├── src/components/ # UI, landing-page blocks, and workspace components
│   └── src/lib/api.ts  # Browser API client and auth-token handling
└── BE/                 # Express API
    ├── src/routes/     # Auth, organization, board, and card routes
    ├── src/controllers/
    ├── src/models/     # Mongoose models
    └── server.js       # API entry point
```

## Features

- User registration and login with JWT access tokens.
- HTTP-only refresh-token cookies and access-token refresh.
- Organization creation and organization switching.
- Organization member invitations by username.
- Board creation, listing, and deletion.
- Card creation, listing, status updates, and deletion.
- Role-aware administrative actions for deleting boards and cards.
- Responsive marketing pages and authenticated workspace UI.
- Light/dark theme support.
- MongoDB persistence through Mongoose.

## Technology stack

### Frontend

- Vite 7 and React 19
- React Router for public, auth, and workspace routes
- Custom responsive CSS design system
- Lucide React icons

### Backend

- Node.js and Express
- MongoDB with Mongoose
- JWT access and refresh tokens
- `bcrypt` for password and refresh-token hashing
- CORS, cookie parsing, compression, Morgan, and security middleware dependencies
- Vercel-compatible server entry point

## Prerequisites

- Node.js 14 or newer. Node.js 18 or newer is recommended for local development.
- npm 6 or newer.
- A running MongoDB instance, either local or hosted, such as MongoDB Atlas.

## Installation

Clone the repository and install dependencies for both applications:

```bash
git clone <repository-url>
cd flow-board

cd BE
npm install

cd ../FE
npm install
```

## Environment configuration

### Backend

Create `BE/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/flow-board
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:3000
PORT=5001
NODE_ENV=development
MAILTRAP_API_KEY=your-mailtrap-api-key
```

Required variables:

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | Secret used to sign and verify access and refresh tokens. |

Optional or environment-specific variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `CLIENT_URL` | `http://127.0.0.1:3001,http://localhost:3001` | Comma-separated frontend origins accepted by CORS. Set this to the actual frontend origin. |
| `PORT` | `5001` | Port used by the Express server. |
| `NODE_ENV` | unset | Enables production cookie behavior when set to `production`. |
| `MAILTRAP_API_KEY` | unset | Mailtrap configuration read by the organization controller. |

Keep `.env` files out of source control. `BE/.gitignore` already ignores the backend environment file, and the frontend ignores `.env*` files.

### Frontend

The frontend defaults to `http://127.0.0.1:5001/api`. To configure it explicitly, create `FE/.env`:

```env
VITE_API_URL=http://localhost:5001/api
```

`VITE_API_URL` must include the `/api` path because the frontend appends route paths such as `/auth/login` and `/org/` to it.

## Running locally

Start the backend in one terminal:

```bash
cd BE
npm run dev
```

The API is available at `http://localhost:5001`.

Start the frontend in a second terminal:

```bash
cd FE
npm run dev
```

The Vite development server is available at `http://localhost:3000`.

Verify that the API is running:

```bash
curl http://localhost:5001/api/health
```

Expected response:

```json
{"message":"Flow Board API is running"}
```

For a clean local setup, set the backend `CLIENT_URL` to the exact origin shown by the frontend, usually `http://localhost:3000`. If you use a different frontend port or hostname, update `CLIENT_URL` accordingly.

## End-to-end user flow

1. Open the frontend and create an account at `/signup`.
2. The backend creates the user, hashes the password, returns an access token, and sets an HTTP-only refresh-token cookie.
3. The frontend stores the access token in browser `localStorage` under `flowboard_access_token` and sends it as a Bearer token on protected API requests.
4. Open `/app/organizations` and create an organization. The creator is added as an organization administrator.
5. Invite another registered user by username.
6. Create a board inside the selected organization.
7. Open the board and create cards. New cards begin in `up_next`.
8. Move cards between `up_next`, `in_progress`, and `done`.
9. Organization administrators can remove members and delete boards or cards where supported by the workspace UI and API.
10. Logout attempts to revoke the refresh session and clears the frontend's locally stored access token.

## Application routes

### Public frontend routes

| Route | Description |
| --- | --- |
| `/` | Landing page |
| `/about` | About page |
| `/pricing` | Pricing page |
| `/faq` | Frequently asked questions |
| `/contact` | Contact page |
| `/login` | Login form |
| `/signup` | Registration form |
| `/privacy` | Privacy page |

### Authenticated frontend routes

| Route | Description |
| --- | --- |
| `/app` | Workspace overview |
| `/app/organizations` | Organizations, members, and boards |
| `/app/organizations/:orgId/boards/:boardId` | Board and card workspace |

## Backend API

The API base path is `/api`. Protected endpoints use:

```http
Authorization: Bearer <access-token>
```

Browser requests also include credentials so the refresh-token cookie can be sent to the authentication endpoints.

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | API health check |

### Authentication

| Method | Endpoint | Auth | Body |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | `{ "username": "ada", "email": "ada@example.com", "password": "secret123" }` |
| `POST` | `/api/auth/login` | No | `{ "email": "ada@example.com", "password": "secret123" }` or use `username` |
| `POST` | `/api/auth/refresh-token` | Refresh cookie | No body |
| `POST` | `/api/auth/logout` | Refresh cookie | No body |

Registration and login return an access token. The refresh token is set as an HTTP-only cookie and is not exposed to browser JavaScript.

### Organizations and members

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/org/` | Yes | List organizations |
| `POST` | `/api/org/create` | Yes | Create an organization; creator becomes an admin |
| `GET` | `/api/org/:id` | Yes | Get one organization |
| `GET` | `/api/org/:id/members` | Yes | List organization members |
| `POST` | `/api/org/:orgId/invite` | Yes | Add a registered user by username |
| `DELETE` | `/api/org/:id/:userId` | Yes | Remove a member |

Create-organization body:

```json
{
  "orgName": "Product Team",
  "description": "Product planning and delivery"
}
```

Invite body:

```json
{
  "username": "teammate"
}
```

### Boards

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/board/:orgId` | Yes | Create a board in an organization |
| `GET` | `/api/board/:orgId/list` | Yes | List boards in an organization |
| `DELETE` | `/api/board/:boardId` | Yes | Delete a board; organization admin required |

Create-board body:

```json
{
  "name": "Q1 Launch",
  "description": "Tasks for the Q1 launch"
}
```

### Cards

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/card/:boardId` | Yes | Create a card |
| `GET` | `/api/card/:boardId/list` | Yes | List cards in a board |
| `PATCH` | `/api/card/:cardId/status` | Yes | Update a card status |
| `DELETE` | `/api/card/:cardId` | Yes | Delete a card; organization admin required |

Create-card body:

```json
{
  "title": "Prepare launch checklist",
  "description": "Confirm owners and due dates"
}
```

Status-update body:

```json
{
  "status": "in_progress"
}
```

Valid statuses are `up_next`, `in_progress`, and `done`.

## Data model

MongoDB stores the application using these main collections:

- `user`: username, email, password hash, and role (`user` or `admin`).
- `session`: hashed refresh token, user, request metadata, revocation state, and timestamps.
- `org`: organization name, description, and creator.
- `orgMember`: organization-user membership and membership role.
- `board`: board name, description, organization, and creator.
- `card`: title, description, status, board, and creator.

The relationship is:

```text
User ──< OrgMember >── Organization ──< Board ──< Card
```

## Authentication details

- Passwords are hashed with `bcrypt` before storage.
- Access tokens expire after 15 minutes.
- Refresh tokens expire after 7 days and are stored in an HTTP-only cookie.
- The frontend adds the access token to protected requests as `Authorization: Bearer ...`.
- The frontend persists the access token in `localStorage`; use HTTPS and review this choice before production use.
- Production refresh cookies use `secure` and `sameSite: none`, so the deployed frontend and backend must be configured for HTTPS and compatible cross-origin credentials.

## Production builds

Build and run the frontend:

```bash
cd FE
npm run build
npm start
```

Run the backend in production mode:

```bash
cd BE
NODE_ENV=production npm start
```

For a Vercel deployment, create **two projects** from this repository:

| Project | Root Directory | Build/output |
| --- | --- | --- |
| Frontend | `FE` | Vite build to `dist` (configured by `FE/vercel.json`) |
| Backend | `BE` | Node.js function via `BE/vercel.json` |

Deploy the backend first and add these environment variables in its Vercel project settings:

- `MONGO_URI`: a reachable MongoDB connection string. Allow Vercel's network access in your database provider.
- `JWT_SECRET`: a long, random signing secret.
- `CLIENT_URL`: the exact frontend origin, such as `https://flow-board.vercel.app` (comma-separate additional allowed origins).
- `NODE_ENV`: `production`.
- `MAILTRAP_API_KEY`: optional; only needed for email features.

The frontend's production API calls use same-origin `/api` requests, and `FE/vercel.json` proxies them to the backend so the browser can retain the HTTP-only refresh cookie. Update that rewrite if the backend project URL changes. `FE/vercel.json` also sends deep links to the SPA entry point, so routes such as `/app/organizations` work on refresh. The backend entry point exports a Vercel request handler and still starts a listener when run locally.

For local development, keep using `FE/.env` with `VITE_API_URL=http://localhost:5001/api`; the frontend also uses that URL by default in Vite development mode. Never put backend secrets in frontend environment variables.

## Available scripts

### Frontend (`FE/`)

```bash
npm run dev      # Start Vite development server
npm run build    # Create a production build
npm start        # Serve the production build
npm run lint     # Run the configured lint command
npm run format   # Format the frontend source tree with Prettier
```

### Backend (`BE/`)

```bash
npm run dev      # Start the API with nodemon
npm start        # Start the API with Node.js
```

## Troubleshooting

### The browser reports a CORS error

Make sure `BE/.env` contains the exact frontend origin, including scheme and port:

```env
CLIENT_URL=http://localhost:3000
```

Restart the backend after changing environment variables.

### The frontend cannot reach the API

Check that the backend is running on port `5001` and that `FE/.env.local` points to:

```env
VITE_API_URL=http://localhost:5001/api
```

### Protected requests return 401 or 403

Register or log in again, confirm that the access token exists in browser storage, and ensure the request is sent to the same backend configured in `VITE_API_URL`.

### Organization or board data is empty

Confirm that MongoDB is reachable through `MONGO_URI`. Also confirm that the logged-in user is a member of the organization; board and card access is membership-based.

## Project status and considerations

This project is an actively evolving application. Before a production launch, review authorization coverage for every organization-management endpoint, add automated API and UI tests, add centralized error handling and request validation to all resources, and decide whether browser `localStorage` is the appropriate access-token storage strategy for the threat model.

## License

The frontend includes an ISC license file in `FE/LICENSE`. Check the repository's licensing requirements before redistributing the complete monorepo.
