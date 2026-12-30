<div align="center">

# 🎯 InterviewIQ

**Practise the interview before it counts.**

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js_22-339933?logo=node.js&logoColor=white)
![Automated tests](https://img.shields.io/badge/automated%20tests-36%20passing-brightgreen)

[Tour](#-application-demo-screenshots) · [Features](#-features) · [Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Run it](#-run-it) · [Testing](#-testing)

![Home screen](docs/screenshots/home.png)

</div>

## 💡 The problem
Freshers often face their first real interview with little practice and no feedback. InterviewIQ gives them a timed mock interview for their chosen role, scores each answer and keeps a history to show progress.

## 📸 Application demo screenshots

The screenshots below show the main user journey in InterviewIQ.AI. They are stored in [`docs/screenshots/`](docs/screenshots/) and will render directly on GitHub after you push the repository.

| Home page | Interview setup |
|---|---|
| <a href="docs/screenshots/home.png"><img src="docs/screenshots/home.png" alt="InterviewIQ home page" width="480"></a> | <a href="docs/screenshots/setup.png"><img src="docs/screenshots/setup.png" alt="Configure role and interview" width="480"></a> |
| **Live interview** | **Interview report** |
| <a href="docs/screenshots/interview.png"><img src="docs/screenshots/interview.png" alt="Timed interview question and answer screen" width="480"></a> | <a href="docs/screenshots/report.png"><img src="docs/screenshots/report.png" alt="Interview performance report" width="480"></a> |
| **Interview history** | **Interview session (provided capture)** |
| <a href="docs/screenshots/history.png"><img src="docs/screenshots/history.png" alt="Previous interviews and progress history" width="480"></a> | <a href="docs/screenshots/interview-session-user.png"><img src="docs/screenshots/interview-session-user.png" alt="User-provided interview session screenshot" width="480"></a> |

**Screenshot note:** The provided interview-session capture displays the offline-estimate notice. This is expected when Groq is not configured or an AI request falls back to offline scoring. Offline scoring evaluates answer length and structure, not factual correctness. Configure `GROQ_API_KEY` as described below to enable Groq-based evaluation.


## ✨ Features
| Feature | What you get |
|---|---|
| 📄 Resume analysis | Upload a PDF to pick up skills and projects |
| 🧠 Role-based questions | Five HR or technical questions |
| ⏱️ Timed answers | 60 to 120 seconds, by difficulty |
| 🎙️ Voice support | Spoken questions and speech-to-text in supported browsers |
| 📈 Progress focus | Average, best score, change and the skill to practise next |
| 📊 Scored report | Confidence, communication, correctness and graphs |
| 📥 PDF download | Keep and share your report |
| 💳 Credits | 100 on sign-up, then 150 free every 24 hours |
| 🤖 AI interviewer | Open models on Groq's free plan |
| 🔌 Offline mode | Runs without any AI model |

## 🔄 How it works
```mermaid
flowchart LR
    A[Sign in] --> B[Choose role or upload resume]
    B --> C[5 timed questions]
    C --> D[Each answer scored]
    D --> E[Report and history]
```

## 🏗️ Architecture
```mermaid
flowchart LR
    UI[React client] -->|HTTP + cookie| R[Express routes]
    R --> M[Middleware] --> C[Controllers]
    C --> DB[(MongoDB)]
    C --> AI[AI service]
    AI --> GQ[Groq API]
    AI -.fallback.-> OFF[Offline rules]
    C --> CR[Free credits]
```

### One answer, end to end
```mermaid
sequenceDiagram
    Browser->>API: POST /interview/submit-answer
    API->>API: Verify login cookie
    API->>MongoDB: Find interview by id and owner
    API->>AI: Score the answer
    AI-->>API: Scores and feedback
    API->>MongoDB: Save
    API-->>Browser: Feedback
```

## 🛡️ Engineering highlights
<details>
<summary><b>What if someone edits the credits in the browser?</b></summary>

The browser sends no amounts. Interview cost and daily credits are defined on the server.
</details>

<details>
<summary><b>What if a user guesses another interview's id?</b></summary>

Every lookup matches both the interview id and the signed-in user, so the API returns 404.
</details>

<details>
<summary><b>What if someone tries to beat the timer?</b></summary>

The server records when each question starts and checks the time itself. The first submission is final.
</details>

<details>
<summary><b>What if two interviews start at the same moment?</b></summary>

Credits are checked and deducted in one database update, so the same credits cannot be spent twice.
</details>

<details>
<summary><b>What if someone claims free credits twice at once?</b></summary>

The 24-hour check and the credit add happen in one database update.
</details>

<details>
<summary><b>What if the AI service is down?</b></summary>

Built-in rules take over. Offline scores are labelled as estimates. If creating an interview fails, the credits are returned.
</details>

## 🧰 Tech stack
| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, Redux Toolkit, React Router, Tailwind CSS, Axios, Recharts, jsPDF |
| Backend | Node.js, Express 5, Multer, pdfjs-dist |
| Database | MongoDB, Mongoose |
| Security | bcryptjs, JWT in an httpOnly cookie, CORS, Helmet, rate limiting |
| AI (optional) | Groq API, free plan, openai/gpt-oss-120b |
| Testing | Node test runner, Supertest, Vitest, Testing Library |
| Delivery | Docker, Render blueprint, GitHub Actions |

## 🚀 Run it
Needs Node.js 22.13+ and MongoDB (local or Atlas). Works on Windows, macOS and Linux.

```bash
npm run setup   # installs both apps and creates server/.env
npm run dev     # API on http://localhost:8000, app on http://localhost:5173
```

For AI mode, create a free key at [console.groq.com/keys](https://console.groq.com/keys) and set `GROQ_API_KEY` in `server/.env`. Without it the app uses offline rules.

### Database
| Where | `MONGODB_URL` | View data with |
|---|---|---|
| Local MongoDB Community Server | `mongodb://127.0.0.1:27017/interviewiq` | Compass, connect to `mongodb://127.0.0.1:27017` |
| Atlas (local or deployed app) | `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/interviewiq` | Compass, connect with the same Atlas string |

Compass is a viewer, not a database server. A deployed site cannot reach the MongoDB on your computer, so use Atlas for deployment.

Production build, Docker and hosting: [Deployment](docs/DEPLOYMENT.md)

<details>
<summary><b>Environment variables (server/.env)</b></summary>

| Variable | Required | Purpose |
|---|---|---|
| PORT | No | Default 8000 |
| MONGODB_URL | Yes | Database connection |
| JWT_SECRET | Yes | Long random string |
| CLIENT_URL | No | Frontend address |
| GROQ_API_KEY | No | Free Groq key; empty means offline mode |
| GROQ_MODEL | No | Default openai/gpt-oss-120b |
| GROQ_TIMEOUT_MS | No | Default 30000 |
| COOKIE_SECURE | No | Production only, see Deployment |
</details>

**2-minute tour:** register → Start Interview → enter a role → answer five questions → download the report → open the coin menu and claim free credits.

## 📁 Project structure
```
client/src   pages, components, redux, assets
server/      routes, middlewares, controllers, services, models, constants, tests
docs/        architecture, API, testing, deployment and screenshots
scripts/     setup, dev and start commands
```
More detail: [Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Testing](docs/TESTING.md) · [Deployment](docs/DEPLOYMENT.md)

## 🧪 Testing
```bash
npm test
npm run lint
npm run build
```
All 22 server tests and 14 client tests passed, with clean lint and a successful build. MongoDB must be running for the server tests, and their test database is erased. CI is configured to run these checks on pushes and pull requests.

## 🤖 AI development experience (Code0)
See the [Code0 activity log](CODE0_LOG.md).

## ⚠️ Known limitations
- Offline scoring measures length and structure, not correctness.
- Daily credits are per account, so one person can register several accounts.
- No password reset or email verification. Rate limiting covers sign-in only.
- Image-only resumes are not read.
- With AI on, resume text and answers are sent to Groq. The free plan has rate limits; when a request fails, offline rules take over.

## 🗺️ Next steps

Potential future improvements include password reset, email verification, broader rate limiting, topic-wise progress and stronger resume parsing for image-only PDFs.
