import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { NAV_ITEMS, HOME_LABEL, can, homeFor, ROLE_LABELS } from '../auth/permissions';
import { SHOW_DEMO_ACCOUNTS } from '../auth/mockCredentials';
import { USERS } from '../data/mockData';

export default function Layout() {
  const { state, dispatch, user } = useApp();
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  if (!user) return <Navigate to="/login" replace />;

  const home = homeFor(user);
  // Only the entries this role is allowed to use.
  const links = NAV_ITEMS
    .filter((l) => l.home || can(user, l.permission))
    .map((l) => (l.home ? { ...l, to: home, label: HOME_LABEL[user.role] ?? 'Review queue' } : l));
  const canNotify = can(user, 'notifications.view');
  const unread = state.notifications.filter((n) => n.userId === user.id && !n.read).length;

  // Demo only: jump to another seeded account without a password. Hidden unless demo accounts are shown.
  const switchTo = (target) => {
    dispatch({ type: 'login', userId: target.id });
    setSwitching(false);
    navigate(homeFor(target));
  };
  const logout = () => {
    dispatch({ type: 'logout' });
    navigate('/login', { replace: true });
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
          {canNotify && (
            <NavLink to="/app/notifications">
              Notifications {unread > 0 && <span className="badge">{unread}</span>}
            </NavLink>
          )}
        </nav>
        <div className="account">
          <strong>{user.name}</strong>
          <span>{user.title}</span>
          <span className="role-chip">{ROLE_LABELS[user.role]}</span>
          {SHOW_DEMO_ACCOUNTS && (
            <>
              <button className="link-btn" onClick={() => setSwitching((s) => !s)} aria-expanded={switching}>
                Switch workspace (demo)
              </button>
              {switching && (
                <ul className="switcher">
                  {USERS.filter((u) => u.id !== user.id && u.active !== false).map((u) => (
                    <li key={u.id}><button onClick={() => switchTo(u)}>{u.name}<small>{u.title}</small></button></li>
                  ))}
                </ul>
              )}
            </>
          )}
          <button className="link-btn" onClick={logout}>Sign out</button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <p className="where"><b>CBIT</b> / {user.title}</p>
          {canNotify && (
            <NavLink to="/app/notifications" className="bell" aria-label={`Notifications, ${unread} unread`}>
              🔔{unread > 0 && <span className="dot" />}
            </NavLink>
          )}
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
