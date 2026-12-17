// MOCK ONLY. Stand-in for the credential check a real backend will do.
// Delete this file when POST /api/auth/login exists: the server holds hashed passwords,
// the browser never does.
import { DEMO_PASSWORD } from '../data/mockData';

// One entry per role. Listed on the sign-in page in development.
export const DEMO_ACCOUNTS = [
  { role: 'requester', label: 'Requestor', email: 'alex.reyes@cbit.edu', password: 'Requestor@2026' },
  { role: 'chair', label: 'Chairperson', email: 'jehanie.macasawang@msunaawan.edu.ph', password: 'Chairperson@2026' },
  { role: 'dean', label: 'College Dean', email: 'lilybeth.coronel@msunaawan.edu.ph', password: 'Dean@2026' },
  { role: 'staff', label: 'CBIT Staff', email: 'kaira.bagares@msunaawan.edu.ph', password: 'CBITStaff@2026' },
  { role: 'chancellor', label: 'Other Office Staff', email: 'loreluz.estolloso@msunaawan.edu.ph', password: 'OfficeStaff@2026' },
];

// Other seeded accounts (second requestor, second Chairperson) keep the shared demo password.
const SHARED = ['lara.mendoza@cbit.edu', 'estherlina.pontioso@msunaawan.edu.ph'];

export const MOCK_CREDENTIALS = {
  ...Object.fromEntries(SHARED.map((e) => [e, DEMO_PASSWORD])),
  ...Object.fromEntries(DEMO_ACCOUNTS.map((a) => [a.email, a.password])),
};

// Show the Demo Accounts panel (and the quick account switcher) in development, or when a
// deployment opts in with VITE_SHOW_DEMO_ACCOUNTS=true. Off by default in production builds.
export const SHOW_DEMO_ACCOUNTS = import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === 'true';
