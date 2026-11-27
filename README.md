# ThinkFlow

Premium full-stack quiz application built with React, Express, TypeScript, and MongoDB Atlas.

## Setup

1. In MongoDB Atlas, create database user `karthikediga` and copy its password.
2. Add the password to `thinkflow/backend/.env` by replacing `<db_password>` in `MONGODB_URI`.
3. Allow your local IP in MongoDB Atlas Network Access.
4. Run `npm install` at the project root.
5. Run `npm run seed`.
6. Run `npm run dev`.

Frontend: http://localhost:5173

Backend: http://localhost:5000

## Scripts

- `npm run dev` - run frontend and backend
- `npm run build` - production build
- `npm run seed` - seed 240 quiz questions
- `npm run lint` - run frontend build validation
- `npm run test` - backend tests

Never commit `backend/.env`. Use `backend/.env.example` as the template.

## Production deployment

The frontend and API are deployed separately. Configure these values in the hosting dashboards:

- **Vercel** (project root: `frontend`): `vercel.json` proxies `/api/*` to the Render API. If you prefer direct API requests, set `VITE_API_URL=https://thinkflow-ro63.onrender.com` in the Production environment and redeploy.
- **Render** (service root: `backend`): build with `npm install && npm run build`, start with `npm start`, and set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, and `FRONTEND_URL=https://thinkflow-eight.vercel.app`.

`FRONTEND_URL` must exactly match the deployed frontend origin so credentialed CORS and secure authentication cookies work. Set the Render service's `MONGODB_URI` and `JWT_SECRET` as private environment variables; never place them in Vercel frontend variables.
