# Render deployment

The root `render.yaml` deploys the Vite client as a Render Static Site and the
Express API as a Render Web Service. In Render, create a Blueprint from this
repository and select the repository's root `render.yaml`.

## Required setup

1. Create a MongoDB database that is reachable from Render. In MongoDB Atlas,
   allow the Render service to connect and copy the connection URI.
2. During Blueprint setup, provide `MONGODB_URI` for the API service.
   Render generates `JWT_SECRET`; set `GEMINI_API_KEY` if the chatbot should be
   enabled.
3. Keep the two service names from `render.yaml`, since the frontend API URL
   and backend CORS origin use those Render hostnames. If you rename a service
   or add a custom domain, update `VITE_API_URL` and/or `CLIENT_URL` accordingly.
4. Once the API is healthy, create the initial admin from the API service's
   Shell. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` as temporary environment
   variables in the Render dashboard, run `npm run create-admin`, then remove
   those temporary variables. Do not put credentials in the repository.

The API health check at `/health` reports unhealthy until MongoDB is connected.
The resume upload uses MongoDB GridFS, so it does not depend on ephemeral
instance storage.

## Vercel frontend with the Render API

The Vercel frontend uses React Router. Keep the Vercel project root set to
`client`; `client/vercel.json` rewrites direct route requests to the SPA entry
point so URLs such as `/admin/login` work on refresh and direct navigation.

1. In Vercel, set `VITE_API_URL` to the Render API URL ending in `/api`, then
   redeploy the frontend.
2. In the Render API service, set `CLIENT_URL` to the exact Vercel origin
   (scheme and hostname only, with no path). Multiple origins can be
   comma-separated. Save the setting and redeploy/restart the API service.

Do not use `*` for `CLIENT_URL`; the API uses credentialed requests.

The admin cookie is `SameSite=None; Secure` when `NODE_ENV=production`, which
is required when the Vercel frontend calls the Render API across sites. Ensure
`NODE_ENV` is set to `production` on the Render API service and redeploy it.
