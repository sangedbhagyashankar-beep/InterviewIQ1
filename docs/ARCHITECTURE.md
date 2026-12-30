# Architecture

## Folders
```
client/src/
  api.js        one HTTP client for every request
  pages/        one file per route
  components/   UI pieces, grouped by home, interview, report, history
  hooks/        interview flow, speech, speech recognition, countdown
  utils/        PDF export and score bands
  redux/        signed-in user
server/
  routes/       URL to handler mapping
  middlewares/  login check, rate limit, file upload, error handling
  controllers/  request logic
  services/     AI, offline fallback, progress summary, prompts
  models/       User, Interview
  constants/    interview cost and daily credits
  tests/        API and unit tests
```

## Data models
- **User:** name, email (unique), passwordHash (never returned), credits, lastClaimAt
- **Interview:** userId (indexed), role, experience, mode, resumeText, questions[] (with `askedAt`), finalScore, status

## Key decisions
| Decision | Reason |
|---|---|
| Credit amounts stored on the server | The browser cannot change them |
| Interview lookups include userId | One user cannot open another's interview |
| Server records when a question starts | The time limit cannot be faked |
| First submission of an answer is final | Scores cannot be improved by resending |
| Credits deducted in one conditional update | Two requests cannot spend the same credits |
| Credits refunded if question creation fails | Users do not pay for errors |
| Daily claim is one conditional update | Credits are not added twice |
| Offline fallback for AI | The app keeps working without the AI service |
| Resume kept in memory | The uploaded file is never written to disk |
| Hosted model through Groq | Works on small cloud hosts; the free plan has rate limits |
