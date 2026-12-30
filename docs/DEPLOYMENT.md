# Deployment
One Node server serves both the API and the built React app.

## Try the production build locally
With MongoDB running (local or Atlas):
```bash
npm run setup
npm run preview     # http://localhost:8000
```

## Docker
```bash
JWT_SECRET=any_long_random_text GROQ_API_KEY=your_key docker compose up --build
```
PowerShell: `$env:JWT_SECRET="any_long_random_text"; $env:GROQ_API_KEY="your_key"; docker compose up --build`

The bundled database is visible in Compass at `mongodb://127.0.0.1:27018`. To use Atlas, set `MONGODB_URL` as well.

## Render with MongoDB Atlas (free)
1. Push the project to GitHub. Do not commit `server/.env`.
2. Create a free Atlas cluster and a database user. Under Network Access allow `0.0.0.0/0` and use a strong password.
3. In Render choose **New → Blueprint** and select the repository (`render.yaml` is included).
4. Enter `MONGODB_URL` (Atlas string) and `GROQ_API_KEY`.
5. Open `https://<your-app>.onrender.com/api/health`; it should return `{"status":"ok"}`.

To view the live data, connect Compass with the same Atlas string.

## Production settings
| Variable | Notes |
|---|---|
| MONGODB_URL, JWT_SECRET | Required |
| GROQ_API_KEY | Turns on AI questions and scoring |
| COOKIE_SECURE | Leave unset on HTTPS hosts |
