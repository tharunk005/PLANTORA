# Plantora

Minimal React, Vite, and Tailwind CSS starter for the Plantora indoor plant store.

## Getting started

```sh
npm install
npm run dev
```

Place the hero video at `public/videos/hero.mp4`. It will be available in the app at `/videos/hero.mp4`.

## API server

The Express API lives in `server/` and uses Drizzle with Neon Serverless PostgreSQL.

1. Copy `.env.example` to `.env` and `server/.env.example` to `server/.env`.
2. Set `VITE_API_URL` in the root environment and configure `DATABASE_URL`, `CLIENT_URL`, and a unique `JWT_SECRET` in `server/.env`. `CLIENT_URL` accepts comma-separated exact origins; local development allows both `localhost` and `127.0.0.1`.
3. Use a pooled Neon connection string for the running API. Set `DATABASE_URL_UNPOOLED` to the direct connection string for schema changes.
4. From `server/`, run:

   ```sh
   npm install
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```

`GOOGLE_CLIENT_ID` in `server/.env` must match `VITE_GOOGLE_CLIENT_ID` in the root environment for Google sign-in. The Google client secret stays server-side.

`render.yaml` defines the Render web service. Configure its `DATABASE_URL`, `CLIENT_URL`, `JWT_SECRET`, Google credentials, and Razorpay keys in the Render dashboard; do not commit `.env` files. Keep `RAZORPAY_KEY_SECRET` server-side.

## Production deployment

- **Render API:** deploy from the root using `render.yaml`. Set `DATABASE_URL` to the pooled Neon connection string, `CLIENT_URL` to the exact Vercel origin, and configure a unique `JWT_SECRET`. Add Google and Razorpay credentials when those sign-in/payment methods are enabled. Render supplies `PORT`.
- **Vercel frontend:** import the repository with the root directory, build command `npm run build`, and output directory `dist`. Set `VITE_API_URL` to the Render API origin and `VITE_GOOGLE_CLIENT_ID` if Google sign-in is enabled. `vercel.json` rewrites client routes to `index.html` for refresh-safe SPA navigation.
- Use Razorpay test credentials in development and production credentials only in the Render environment. Never expose the Razorpay secret in a `VITE_*` variable.
