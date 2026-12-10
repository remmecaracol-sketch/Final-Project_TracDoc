# Defense prep: TracDoc

## 1. Today, before 6:00 PM (deliverable due Dec 10)

1. One member creates a **public** GitHub repo under a personal account, pushes this project to `main`.
2. Every member clones it and makes at least one real commit through a branch + PR (commit history is checked). Suggested split:
   - Member A: Docker files + README "Run with Docker"
   - Member B: `ci.yml` (branch `ci/add-github-actions`) → PR → green check
   - Member C: mock data review against the SRS (`src/data/mockData.js`)
   - Member D: a UI fix or copy change (branch `feat/...`) → PR with Vercel preview
3. The Vercel account owner imports the repo (Framework: Vite, defaults), deploys, then opens the link in Incognito, checks Console (F12) for red errors, and refreshes `/app/documents`.
4. Do the full loop once: feature branch → PR → green CI + Vercel preview comment → merge → production updates.
5. Put the live link in README, then submit the **Vercel link + GitHub link** in Google Classroom.

## 2. Align with your SRS

Open your SRS beside the app and fix any mismatch in `mockData.js` (users, roles, document types, statuses) and in page labels. Be ready to point at the SRS requirement behind each screen.

| Screen | Route |
| --- | --- |
| Sign in / forgot / reset / expired link | /login, /forgot-password, /reset-password |
| Requestor dashboard, my documents | /app, /app/documents |
| Submit document (validation, attachment error) | /app/submit |
| Tracking, revise & resubmit, confirm receipt | /app/documents/:id |
| Reviewer queue + approve / return | /app (Chair, Dean, Finance, OVCF, Chancellor) |
| Document register, verify & route, release, audit trail | /app, /app/release, /app/audit (CBIT Staff) |
| Notifications, track by code | /app/notifications, /app/track |

## 3. Demo script (6 min, on the Vercel link)

Alex submits → Chairperson approves → Dean approves → CBIT Staff verifies and picks "Funded activity" → Finance → OVCF → Chancellor → Staff records release → Alex confirms receipt. Show TD-2026-0139 (returned) and an empty search result. Shrink to phone size once.

## 4. Bug-fixing drill (practice this)

Reproduce → read the Console → find the file → fix → verify. Practise:
- Change a status label in `mockData.js` and see it everywhere.
- Delete `vercel.json` on a branch and see the preview 404 on refresh.
- Break an import's capitalization and watch CI turn red.
- After a fix: `docker compose up --build -d` to refresh the container.

## 5. Questions every member should answer

- **-p 8080:80?** Laptop port 8080 → container port 80 (Nginx).
- **Why copy package*.json before the code?** Docker caches that layer, so rebuilds skip `npm ci` when only code changed.
- **Why two stages?** Node builds `dist/`; the final image is only Nginx + static files, so it is small.
- **Why Docker if Vercel hosts it?** Same build on any computer; Vercel does not run the Dockerfile.
- **CI vs CD?** CI (GitHub Actions) installs and builds every push/PR; CD (Vercel) publishes previews and production.
- **404 on refresh?** Client-side routing; `vercel.json` / `nginx.conf` send every path to `index.html`.
- **Bad release in production?** Instant Rollback in Vercel first, then fix on a branch and PR.
- **SRS adds a form field?** Update the form + validation in `Requester.jsx`, the sample data, push through a PR so CI and Vercel redeploy, and rebuild the Docker image.
- **Where is the workflow logic?** `AppContext.jsx` reducer: `submit`, `approve`, `return`, `resubmit`, `route`, `release`, `confirmReceipt`.

## 6. Defense day

Docker Desktop open with Engine running and the container up at localhost:8080. Tabs ready: Vercel site, Vercel Deployments, GitHub Actions, a merged PR, SRS. Laptop charged.
