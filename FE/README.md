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

By default, the app expects the backend API at:

```bash
http://127.0.0.1:5001/api
```

To use another API URL, create `FE/.env` and set:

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

Add `VITE_API_URL` in the Vercel project's Environment Variables for every
environment you deploy. Set it to the public URL of an already hosted API,
including its `/api` prefix, for example `https://api.example.com/api`. Vite
embeds this value into the frontend at build time, so redeploy after changing
it. The frontend cannot provide authentication or persist board data without a
reachable backend API, and the API must allow requests and credentialed cookies
from the frontend's HTTPS origin.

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
