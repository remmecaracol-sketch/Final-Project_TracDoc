# TracDoc · CBIT Document Control

TracDoc tracks academic documents at the College of Business and Information Technology from submission to release. One document code follows each request through the Department Chairperson, College Dean, CBIT Staff, and (for funded activities) Finance Office, OVCF, and Chancellor.

CCC 181 final project · Frontend only (React + Vite + React Router) · Mock data, no backend.

**Live site:** https://YOUR-PROJECT.vercel.app  ← replace after deploying
**Repository:** https://github.com/YOUR-USER/tracdoc  ← replace

## Demo accounts

All accounts use the password `demo1234`. You can also click **Switch workspace** in the sidebar to change roles during a demo.

| Role | Email |
| --- | --- |
| Student / Faculty (requestor) | alex.reyes@cbit.edu |
| DIT Department Chairperson | jehanie.macasawang@msunaawan.edu.ph |
| DABM Department Chairperson | estherlina.pontioso@msunaawan.edu.ph |
| DHM Department Chairperson | loreluz.estolloso@msunaawan.edu.ph |
| College Dean | lilibeth.coronel@msunaawan.edu.ph |
| CBIT Staff (document control) | kaira.bagares@msunaawan.edu.ph |

Changes are saved in the browser (localStorage). To restore the sample data, open the browser console (F12) and run `localStorage.removeItem("tracdoc-state-v1"); location.reload();`

## Run locally

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Run with Docker

1. Install Docker Desktop and make sure it shows **Engine running**.
2. Run: `docker compose up --build -d`
3. Open: http://localhost:8080/app
4. Stop: `docker compose down`

Without Compose:

```bash
docker build -t ccc181-final:1.0 .
docker run -d --name ccc181-final -p 8080:80 ccc181-final:1.0
```

After a code change, rebuild: `docker compose up --build -d` (or `docker rm -f ccc181-final`, then build and run again).

## Deployment

- **CI:** `.github/workflows/ci.yml` runs on every push and pull request to `main`: install (`npm ci`), lint and tests if present, then `npm run build`.
- **CD:** Vercel is connected to this repository. Every pull request gets a preview link; every merge to `main` deploys to production automatically.
- **Page refresh:** `vercel.json` rewrites all paths to `index.html` so React Router pages do not 404 on refresh. `nginx.conf` does the same inside Docker.
- **Rollback:** Vercel → Deployments → previous Ready deployment → ⋯ → Instant Rollback. Then fix on a new branch and PR.
- **Secrets:** none are needed. Any future variables go in Vercel → Settings → Environment Variables, never in the repo.

## Project structure

```
src/
  data/mockData.js        users, offices, document types, statuses, sample documents (edit to match the SRS)
  context/AppContext.jsx  app state and workflow rules (submit, approve, return, route, release)
  components/Layout.jsx   sidebar, top bar, mobile menu, role switcher
  components/ui.jsx       status pill, tables, journey timeline, loading and empty states
  pages/auth/Auth.jsx     sign in, forgot password, reset password, expired link
  pages/Requester.jsx     dashboard, my documents, submit document (form + attachment validation)
  pages/Offices.jsx       review queue, CBIT document register, release management, audit trail
  pages/Shared.jsx        document detail with role-based actions, track, notifications, 404
```

## Team

| Member | Main contribution |
| --- | --- |
| Remme Caracol | Module |
| Jessabel M. Janolino | Module |
| Gail H. Pagutayao | Module |
