# API reference
Base URL in development: `http://localhost:8000/api`. In production the same server serves `/api` and the app. Routes marked 🔒 need the login cookie.

| Method and path | Body | Success |
|---|---|---|
| GET `/health` | none | 200, or 503 if the database is down |
| POST `/auth/register` | name, email, password | 201, user |
| POST `/auth/login` | email, password | 200, user |
| GET `/auth/logout` | none | 200 |
| GET `/user/current-user` 🔒 | none | 200, user |
| POST `/interview/resume` 🔒 | form-data `resume` (PDF, max 5 MB) | 200, extracted data |
| POST `/interview/generate-questions` 🔒 | role, experience, mode (`HR` or `Technical`) | 201, 5 questions |
| POST `/interview/start-question` 🔒 | interviewId, questionIndex | 200, `timeLeft` |
| POST `/interview/submit-answer` 🔒 | interviewId, questionIndex, answer | 200, feedback |
| POST `/interview/finish` 🔒 | interviewId | 200, report |
| GET `/interview/get-interview` 🔒 | none | 200, list |
| GET `/interview/progress` 🔒 | none | 200, averages, trend and focus tip |
| GET `/interview/report/:id` 🔒 | none | 200, report |
| POST `/credits/claim` 🔒 | none | 200, message and user; 429 if claimed in the last 24 hours |

## Errors
Errors return `{ "message": "..." }`: 400 bad input, 401 not signed in, 402 not enough credits, 404 not found, 409 conflict, 429 too many failed sign-ins or credits already claimed, 500 server error.
