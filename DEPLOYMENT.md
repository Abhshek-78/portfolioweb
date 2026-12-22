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
