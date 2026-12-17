// All credential checking lives here. The UI only calls login() and gets back a user or an error,
// so moving to Node + Express + MySQL means replacing the body of login() with:
//   const res = await fetch('/api/auth/login', { method: 'POST', credentials: 'include', ... });
// and nothing else in the app has to change.
import { MOCK_CREDENTIALS } from './mockCredentials';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
export const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

// Resolves to { user } or rejects with an Error whose message is safe to show.
// `users` is the seeded account list; a real API would not need it.
export async function login(email, password, users) {
  await delay(250); // feels like a network call, and exercises the loading state
  const key = normalizeEmail(email);
  const user = users.find((u) => normalizeEmail(u.email) === key);
  // Same message for "no such account" and "wrong password" so the form does not reveal which emails exist.
  if (!user || password !== MOCK_CREDENTIALS[key]) throw new Error('The email or password is incorrect. Check both and try again.');
  if (user.active === false) throw new Error('This account has been deactivated.');
  return { user };
}
