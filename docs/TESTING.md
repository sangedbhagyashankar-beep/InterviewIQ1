# Testing and debugging

```bash
npm test        # server tests need MongoDB running; their test database is erased
npm run lint
npm run build
```

## Automated tests
The repository defines **36 automated test cases**: **Server (22):** sign-up, login and access checks, the interview flow, ownership, credits, free daily claim, Groq requests and reply checks, server-side time limit, repeated submissions, progress summary, security headers, rate limit, offline rules.

**Client (14):** register and sign-in errors, protected pages, setup validation, a two-question interview, auto-submit on timeout, retry, history states and the report.

## Previously performed browser checks (earlier version, before the move to Groq and free credits)
Protected page redirect, register, five answers, report, PDF download, history, demo payment, session after reload and a 390 px wide screen.

## Latest results
22 server tests and 14 client tests passed. Lint and production build succeeded (30 December 2026).

## Not tested
Real AI responses, the free credits page in a browser, microphone input, spoken voices, physical phones, load, and the Docker image.

## Problems found and fixed
| Problem | Fix |
|---|---|
| The spoken introduction was skipped because voices load late | Wait for voices before speaking |
| The timer kept running after feedback appeared | Countdown stops on feedback |
| Time limit relied on the browser's number | Server records when each question starts |
| An answer could be resubmitted to change its score | First submission is final |
| Signed-out visitors could open interview and history pages | Protected routes |
| A failed history request looked like "no interviews" | Separate error state |
| Lint reported errors | Fixed, and lint now runs in CI |
| Browser chose the payment amount and credits | Amounts defined on the server |
| Login trusted any email sent by the browser | Password login with bcrypt |

## Manual checklist (tick after you run it)
- [ ] Register, sign out and sign in
- [ ] Upload your own resume
- [ ] Complete one HR and one technical interview in Chrome, with the microphone
- [ ] Download the PDF
- [ ] Claim free credits, then try again and check the wait message
- [ ] Add a Groq key and confirm the feedback is not labelled as an offline estimate
- [ ] Stop the server and check the error message on screen
