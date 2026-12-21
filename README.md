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

## Role-based access

Sign-in sends each user to the dashboard for their role. Pages, sidebar links and actions are all
driven by `src/auth/permissions.js`.

| Role | Dashboard | Demo email | Demo password |
|---|---|---|---|
| Requestor | `/app/requestor` | alex.reyes@cbit.edu | Requestor@2026 |
| Department Chairperson | `/app/chairperson` | jehanie.macasawang@msunaawan.edu.ph | Chairperson@2026 |
| College Dean | `/app/dean` | lilibeth.coronel@msunaawan.edu.ph | Dean@2026 |
| CBIT Staff | `/app/cbit-staff` | kaira.bagares@msunaawan.edu.ph | CBITStaff@2026 |
| Other Office Staff (Chancellor) | `/app/office` | loreluz.estolloso@msunaawan.edu.ph | OfficeStaff@2026 |

There is no Administrator role. Finance and OVCF have no accounts: CBIT Staff record their decisions.

- `src/auth/permissions.js` roles, dashboards, permissions, sidebar entries
- `src/auth/authService.js` `login()`: the only place credentials are checked
- `src/auth/mockCredentials.js` demo passwords (mock only; delete when the backend exists)
- `src/auth/ProtectedRoute.jsx` route guard (`<ProtectedRoute permission="...">`)

The Demo Accounts panel and the "Switch workspace (demo)" menu show only in development. To show them
on a deployed demo, set `VITE_SHOW_DEMO_ACCOUNTS=true` at build time (see `.env.example`).

**Moving to Node + Express + MySQL:** replace the body of `login()` with a call to `POST /api/auth/login`
(httpOnly cookie or JWT, bcrypt-hashed passwords on the server), delete `mockCredentials.js`, and enforce the
same permissions on every API route. The frontend permission checks only hide UI; they are not security.

## Evidence Screenshots
<img width="1917" height="1022" alt="localhost" src="https://github.com/user-attachments/assets/871f3c0e-70d1-41e3-b616-1f650e948214" />
<img width="1917" height="1023" alt="docker" src="https://github.com/user-attachments/assets/131fb113-1c38-4e8b-ac40-8fd5ad6375aa" />
<img width="1912" height="977" alt="console" src="https://github.com/user-attachments/assets/7ce5f357-3079-4828-b494-97a1d811d329" />
<img width="1910" height="960" alt="all pull request" src="https://github.com/user-attachments/assets/755f6acf-560a-480c-be9b-a88605493dc0" />
<img width="1917" height="1021" alt="all workflows" src="https://github.com/user-attachments/assets/80089067-b0a9-4e5f-b068-c847a1e4ddd8" />
<img width="1917" height="962" alt="merged" src="https://github.com/user-attachments/assets/0eb707f4-d13b-4f86-846f-3edf6b2eddcd" />
<img width="1912" height="1022" alt="merged2" src="https://github.com/user-attachments/assets/1127e8a4-9436-4aa3-b5b2-db4f8824b62e" />


