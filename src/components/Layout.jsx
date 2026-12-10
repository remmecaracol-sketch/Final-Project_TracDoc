import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { USERS } from '../data/mockData';

const NAV = {
   requester: [
    { to: '/app', label: 'Overview', end: true },
    { to: '/app/documents', label: 'My documents' },
    { to: '/app/submit', label: 'Submit document' },
  ],
  staff: [
    { to: '/app', label: 'Document register', end: true },
    { to: '/app/release', label: 'Release management' },
    { to: '/app/audit', label: 'Audit trail' },
   
  ],
  reviewer: [
    { to: '/app', label: 'Review queue', end: true },
    { to: '/app/track', label: 'Track document' },
  ],
};

export default function Layout() {
  const { state, dispatch, user } = useApp();
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  if (!user) return <Navigate to="/login" replace />;

  const links = NAV[user.role] ?? NAV.reviewer;
  const unread = state.notifications.filter((n) => n.userId === user.id && !n.read).length;

  const switchTo = (id) => {
    dispatch({ type: 'login', userId: id });
    setSwitching(false);
    navigate('/app');
  };

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="brand">
          <img src="/cbit-logo.png" alt="CBIT seal" width={44} height={44} />
          <span>Trac<b>Doc</b></span>
        </div>
        <p className="brand-sub">Document control</p>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
          <NavLink to="/app/notifications">
            Notifications {unread > 0 && <span className="badge">{unread}</span>}
          </NavLink>
        </nav>
        <div className="account">
          <strong>{user.name}</strong>
          <span>{user.title}</span>
          <button className="link-btn" onClick={() => setSwitching((s) => !s)} aria-expanded={switching}>
            Switch workspace
          </button>
          {switching && (
            <ul className="switcher">
              {USERS.filter((u) => u.id !== user.id).map((u) => (
                <li key={u.id}><button onClick={() => switchTo(u.id)}>{u.name}<small>{u.title}</small></button></li>
              ))}
            </ul>
          )}
          <button className="link-btn" onClick={() => { dispatch({ type: 'logout' }); navigate('/login'); }}>Sign out</button>
          <button className="link-btn muted" onClick={() => { if (window.confirm('Restore the original sample data?')) dispatch({ type: 'reset' }); }}>
            Reset demo data
          </button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <p className="where"><b>CBIT</b> / {user.title}</p>
          <NavLink to="/app/notifications" className="bell" aria-label={`Notifications, ${unread} unread`}>
            🔔{unread > 0 && <span className="dot" />}
          </NavLink>
          <p className="year"><small>Academic year</small>2026 – 2027</p>
        </header>
        <main className="content">
          <Outlet />
        </main>
        <footer className="foot">CBIT Document Control / Secure institutional access</footer>
      </div>
    </div>
  );
}
