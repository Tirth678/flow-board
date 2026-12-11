# Flow Board Frontend

The Flow Board frontend is a Vite-powered React SPA for organizations, boards, and cards. It includes a public product site, authentication screens, a workspace overview, organization management, and a working Kanban board backed by the Express API in `BE/`.

## Local Development

Install dependencies:

```bash
npm install
```

Start the React app:

```bash
npm run dev
```

By default, the app connects to the deployed Flow Board API at:

```bash
https://flow-board-server-main-01.vercel.app/api
```

To use a different API URL (including a local backend), create `FE/.env` and set:

```bash
VITE_API_URL=https://your-api-host.com/api
```

## Deploy the frontend to Vercel

Import this repository into Vercel and configure the project as follows:

| Setting | Value |
| --- | --- |
| Root Directory | `FE` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

The frontend defaults to the deployed Flow Board API above. If you set
`VITE_API_URL` in Vercel's Environment Variables, use the public API URL,
including its `/api` prefix. Vite embeds this value into the frontend at build
time, so redeploy after changing it. The API must allow requests and
credentialed cookies from the frontend's HTTPS origin.

`vercel.json` is included to route direct visits and page refreshes back to the
React SPA, including nested routes such as `/app/organizations`.

## Pages

- Landing page
- About page
- Pricing page
- FAQ page
- Contact page
- Login and signup pages
- App workspace
- Organizations, members, boards, and cards

The authenticated workspace uses real API data. Sign up or log in, create an organization, add a board, and create or move cards through the three workflow columns.

## Backend Contract

The frontend is wired to the Flow Board backend endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/org`
- `POST /api/org/create`
- `POST /api/org/:orgId/invite`
- `GET /api/org/:id/members`
- `POST /api/board/:orgId`
- `GET /api/board/:orgId/list`
- `POST /api/card/:boardId`
- `GET /api/card/:boardId/list`
- `PATCH /api/card/:cardId/status`
