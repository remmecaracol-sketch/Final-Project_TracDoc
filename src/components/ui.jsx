import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { STATUS, OFFICES } from '../data/mockData';
import { currentHolder, userById } from '../context/AppContext';

export const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export function StatusPill({ status }) {
  const s = STATUS[status] ?? { label: status, tone: 'grey' };
  return <span className={`pill pill-${s.tone}`}>{s.label}</span>;
}

export function holderLabel(doc) {
  const role = currentHolder(doc);
  if (!role) return doc.status === 'archived' ? 'Archived' : 'Completed';
  return role === 'requester' ? `Requestor · ${userById(doc.requesterId)?.name || 'Unknown'}` : OFFICES[role];
}

// Short simulated network delay so loading states are visible, as with a real API.
export function useFakeLoading(ms = 350) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return loading;
}

export function Loading({ label = 'Loading documents…' }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      {label}
    </div>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function PageHead({ crumb, title, lead, children }) {
  return (
    <header className="page-head">
      <div>
        {crumb && <p className="crumb">{crumb}</p>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}

export function StatCard({ label, value, note, tone }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <strong className={`stat-value tone-${tone}`}>{String(value).padStart(2, '0')}</strong>
      <span className="stat-note">{note}</span>
    </div>
  );
}

// Table on desktop; each row turns into a card on phones (see .table in styles.css).
export function DocTable({ docs, columns, action }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => <th key={c.key}>{c.label}</th>)}
            {action && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {docs.map((d) => (
            <tr key={d.id}>
              {columns.map((c) => (
                <td key={c.key} data-label={c.label}>{c.render(d)}</td>
              ))}
              {action && <td data-label="Action">{action(d)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const codeLink = (d) => <Link className="code" to={`/app/documents/${d.id}`}>{d.id}</Link>;

// Journey: every office in the route, marked done / current / returned / pending.
export function Journey({ doc }) {
  const holder = currentHolder(doc);
  const steps = [
    { key: 'submitted', label: 'Document submitted', state: 'done' },
    ...doc.route.map((role, i) => {
      let state = 'pending';
      if (i < doc.step || ['ready', 'released', 'received'].includes(doc.status)) state = 'done';
      else if (i === doc.step && doc.status === 'returned') state = 'returned';
      else if (i === doc.step && holder === role) state = 'current';
      return { key: role + i, label: `${OFFICES[role]} ${role === 'staff' ? 'verification' : 'review'}`, state };
    }),
    { key: 'ready', label: 'Endorsed · ready for release', state: doc.status === 'ready' ? 'current' : ['released', 'received'].includes(doc.status) ? 'done' : 'pending' },
    { key: 'released', label: 'Document released', state: doc.status === 'released' ? 'current' : doc.status === 'received' ? 'done' : 'pending' },
  ];
  const icon = { done: '✓', current: '●', returned: '↩', pending: '○' };
  return (
    <ol className="journey">
      {steps.map((s) => (
        <li key={s.key} className={`j-${s.state}`}>
          <span className="j-icon" aria-hidden="true">{icon[s.state]}</span>
          <span>{s.label}</span>
          <span className="j-state">{s.state === 'returned' ? 'Returned' : s.state === 'current' ? 'In progress' : s.state === 'done' ? 'Done' : 'Pending'}</span>
        </li>
      ))}
      {!doc.template && doc.route.length === 3 && (
        <li className="j-note">Finance, OVCF and Chancellor approvals are added by CBIT Staff when the document needs them.</li>
      )}
    </ol>
  );
}

export function History({ doc }) {
  return (
    <ol className="history">
      {[...doc.history].reverse().map((h, i) => (
        <li key={i}>
          <strong>{h.action}</strong>
          <span>{h.by} · {h.office}</span>
          <time>{fmtDateTime(h.at)}</time>
          {h.remarks && <p>“{h.remarks}”</p>}
        </li>
      ))}
    </ol>
  );
}

// Full-screen viewer for a stored PDF (used for scanned copies). Esc or the backdrop closes it.
export function PdfViewer({ file, title, onClose }) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let made = '';
    let cancelled = false;
    fetch(file.dataUrl)
      .then((r) => r.blob())
      .then((b) => { if (!cancelled) { made = URL.createObjectURL(new Blob([b], { type: 'application/pdf' })); setUrl(made); } })
      .catch(() => setFailed(true));
    return () => { cancelled = true; if (made) URL.revokeObjectURL(made); };
  }, [file.dataUrl]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div className="viewer-backdrop" onClick={onClose}>
      <div className="viewer" role="dialog" aria-modal="true" aria-label={`Scanned copy: ${title || file.name}`} onClick={(e) => e.stopPropagation()}>
        <div className="viewer-bar">
          <div>
            <strong>{title || 'Scanned copy'}</strong>
            <span>{file.name}</span>
          </div>
          <div className="viewer-actions">
            <a className="btn" href={file.dataUrl} download={file.name}>Download</a>
            <button className="btn btn-primary" onClick={onClose} autoFocus>Close</button>
          </div>
        </div>
        {failed ? <p className="viewer-msg">This file couldn’t be opened. Use Download instead.</p>
          : url ? <iframe className="viewer-frame" src={url} title={`Scanned copy ${file.name}`} />
          : <p className="viewer-msg">Loading scanned copy…</p>}
      </div>
    </div>
  );
}
