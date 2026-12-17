import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { login } from '../../auth/authService';
import { USERS } from '../../data/mockData';
import { homeFor } from '../../auth/permissions';
import { DEMO_ACCOUNTS, SHOW_DEMO_ACCOUNTS } from '../../auth/mockCredentials';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AuthFrame({ children }) {
  return (
    <div className="auth">
      <section className="auth-art">
        <div className="auth-lockup">
          <img src="/cbit-logo.png" alt="CBIT seal" className="auth-seal" />
          <div className="auth-title">
            <div className="auth-name">Trac<b>Doc</b></div>
            <p className="auth-college">College of Business and Information Technology</p>
          </div>
        </div>
        <h2>Every document.<br /><span>A clear way forward.</span></h2>
      </section>
      <section className="auth-side"><div className="auth-card">{children}</div></section>
    </div>
  );
}

export function SignIn() {
  const { user, dispatch } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('alex.reyes@cbit.edu');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Already signed in (for example after a refresh or the Back button): go to your own dashboard.
  if (user) return <Navigate to={homeFor(user)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!EMAIL_RE.test(email)) return setError('Enter a valid institutional email, for example name@cbit.edu.');
    setBusy(true);
    setError('');
    try {
      const { user: found } = await login(email, password, USERS);
      dispatch({ type: 'login', userId: found.id });
      navigate(homeFor(found), { replace: true }); // the role decides the dashboard
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const fillDemo = (a) => { setEmail(a.email); setPassword(a.password); setError(''); };

    return (
    <AuthFrame>
      <p className="crumb">Welcome to TracDoc</p>
      <h1>Sign in to your workspace</h1>
      <p className="lead">Use your institutional account to continue.</p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <form onSubmit={submit} noValidate className="form">
        <label>Institutional email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
        </label>
        <label>Password
          <div style={{ position: "relative" }}><input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" style={{ paddingRight: "4.2rem" }} /><button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? "Hide password" : "Show password"} style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, color: "#475569" }}>{showPass ? "Hide" : "Show"}</button></div>
        </label>
        <Link to="/forgot-password" className="small-link">Forgot password?</Link>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in →'}</button>
      </form>
      {SHOW_DEMO_ACCOUNTS && (
        <section className="demo-accounts" aria-labelledby="demo-title">
          <h2 id="demo-title">Demo accounts</h2>
          <p className="demo-note">For developers and authorized testers only. Select an account to fill in the form.</p>
          <ul>
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.role}>
                <button type="button" onClick={() => fillDemo(a)} aria-label={`Use the ${a.label} demo account`}>
                  <span className="demo-role">{a.label}</span>
                  <span className="demo-cred"><small>Email</small>{a.email}</span>
                  <span className="demo-cred"><small>Password</small>{a.password}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AuthFrame>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) return setError('Enter a valid email address, for example name@cbit.edu.');
    setSent(true);
  };

  if (sent) {
    return (
      <AuthFrame>
        <h1>Check your email</h1>
        <p className="lead">If <b>{email}</b> has a TracDoc account, a reset link is on its way. The link expires in 30 minutes.</p>
        <div className="form">
          <Link className="btn btn-primary btn-block" to="/reset-password?token=demo">Open the reset link (demo)</Link>
          <Link className="btn btn-block" to="/reset-password?token=expired">Open an expired link (demo)</Link>
          <Link to="/login" className="small-link">Back to sign in</Link>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame>
      <h1>Forgot your password?</h1>
      <p className="lead">Enter your institutional email and we’ll send you a reset link.</p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <form onSubmit={submit} noValidate className="form">
        <label>Institutional email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button className="btn btn-primary btn-block">Send reset link</button>
        <Link to="/login" className="small-link">Back to sign in</Link>
      </form>
    </AuthFrame>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (params.get('token') === 'expired') {
    return (
      <AuthFrame>
        <h1>This link has expired</h1>
        <p className="lead">Reset links work for 30 minutes. Request a new one to continue.</p>
        <Link className="btn btn-primary btn-block" to="/forgot-password">Request a new link</Link>
      </AuthFrame>
    );
  }

  if (done) {
    return (
      <AuthFrame>
        <h1>Password updated</h1>
        <p className="lead">You can now sign in with your new password. (Demo accounts keep the passwords listed on the sign-in page.)</p>
        <Link className="btn btn-primary btn-block" to="/login">Go to sign in</Link>
      </AuthFrame>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    if (pw.length < 8) return setError('Use at least 8 characters.');
    if (pw !== confirm) return setError('The passwords do not match. Type the same password in both fields.');
    setDone(true);
  };

  return (
    <AuthFrame>
      <h1>Set a new password</h1>
      <p className="lead">Use at least 8 characters.</p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <form onSubmit={submit} noValidate className="form">
        <label>New password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        <label>Confirm new password<input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
        <button className="btn btn-primary btn-block">Update password</button>
      </form>
    </AuthFrame>
  );
}
