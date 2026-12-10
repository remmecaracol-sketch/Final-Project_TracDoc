import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp, currentHolder, userById } from '../context/AppContext';
import { OFFICES, STATUS } from '../data/mockData';
import { PageHead, StatCard, DocTable, StatusPill, Empty, Loading, useFakeLoading, codeLink, fmtDate, fmtDateTime, holderLabel } from '../components/ui';

const requesterName = (d) => userById(d.requesterId)?.name;

// Chairperson, Dean, Finance, OVCF and Chancellor share this queue.
export function ReviewQueue() {
  const { state, user } = useApp();
  const loading = useFakeLoading();
  const queue = state.documents
    .filter((d) => ['pending', 'under_review'].includes(d.status) && currentHolder(d) === user.role)
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  const mine = state.documents.flatMap((d) => d.history.filter((h) => h.by === user.name).map((h) => ({ ...h, doc: d })));
  const approved = mine.filter((h) => h.action.startsWith('Approved') || h.action === 'Final approval').length;
  const returned = mine.filter((h) => h.action.startsWith('Returned')).length;

  return (
    <>
      <PageHead crumb="Review workspace" title={`${OFFICES[user.role]} review`} lead="Review each request, record your decision, and keep the next office informed." />
      {loading ? <Loading /> : (
        <>
          <div className="stats stats-3">
            <StatCard label="Awaiting review" value={queue.length} note="Oldest received first" tone="gold" />
            <StatCard label="Approved & forwarded" value={approved} note="Recorded in the audit trail" tone="green" />
            <StatCard label="Returned for revision" value={returned} note="Sent back to requestors" tone="red" />
          </div>
          <section className="panel">
            <h2>Awaiting your review</h2>
            {queue.length === 0 ? (
              <Empty title="Your queue is clear">New requests appear here as soon as they reach your office.</Empty>
            ) : (
              <DocTable
                docs={queue}
                columns={[
                  { key: 'code', label: 'Document code', render: codeLink },
                  { key: 'title', label: 'Document', render: (d) => d.title },
                  { key: 'by', label: 'Requestor', render: requesterName },
                  { key: 'type', label: 'Type', render: (d) => d.type },
                  { key: 'recv', label: 'Received', render: (d) => fmtDate(d.updatedAt) },
                ]}
                action={(d) => <Link className="row-link" to={`/app/documents/${d.id}`}>Review</Link>}
              />
            )}
          </section>
          <section className="panel">
            <h2>Recently processed</h2>
            {mine.length === 0 ? <p className="muted">Decisions you record will be listed here.</p> : (
              <ul className="plain-list">
                {mine.slice(-5).reverse().map((h, i) => (
                  <li key={i}><Link to={`/app/documents/${h.doc.id}`}>{h.doc.id}</Link> {h.doc.title} — {h.action} · {fmtDateTime(h.at)}</li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}

export function StaffRegister() {
  const { state } = useApp();
  const loading = useFakeLoading();
  const [q, setQ] = useState('');
  const [office, setOffice] = useState('all');
  const [status, setStatus] = useState('all');
  const docs = state.documents;
  const count = (...s) => docs.filter((d) => s.includes(d.status)).length;

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return docs
      .filter((d) => status === 'all' || d.status === status)
      .filter((d) => office === 'all' || currentHolder(d) === office)
      .filter((d) => !t || [d.id, d.title, requesterName(d)].some((v) => v.toLowerCase().includes(t)))
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [docs, q, office, status]);

  const toRoute = docs.filter((d) => d.status === 'to_route');

  return (
    <>
      <PageHead crumb="CBIT Staff / Document register" title="Document control, at a glance" lead="A single view of every request, handoff, and decision." />
      {loading ? <Loading /> : (
        <>
          <div className="stats stats-6">
            <StatCard label="Total" value={docs.length} note="All records" tone="navy" />
            <StatCard label="Pending" value={count('pending')} note="At Chairperson" tone="gold" />
            <StatCard label="Under review" value={count('under_review', 'to_route')} note="In an office" tone="blue" />
            <StatCard label="Ready" value={count('ready')} note="Awaiting release" tone="green" />
            <StatCard label="Returned" value={count('returned')} note="With requestor" tone="red" />
            <StatCard label="Released" value={count('released', 'received')} note="Completed" tone="green" />
          </div>
          {toRoute.length > 0 && (
            <div className="attention">
              <div>
                <strong>Keep every handoff moving</strong>
                <p>{toRoute.length} document{toRoute.length > 1 ? 's await' : ' awaits'} verification and routing.</p>
              </div>
              <Link className="btn" to={`/app/documents/${toRoute[0].id}`}>Route {toRoute[0].id}</Link>
            </div>
          )}
          <section className="panel">
            <h2>All documents</h2>
            <p className="muted">{shown.length} of {docs.length} records</p>
            <div className="filters">
              <input type="search" placeholder="Search document code, title, or requestor" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
              <select value={office} onChange={(e) => setOffice(e.target.value)} aria-label="Filter by office">
                <option value="all">All offices</option>
                {Object.entries(OFFICES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                <option value="all">All statuses</option>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            {shown.length === 0 ? <Empty title="No records match these filters">Clear the search or choose another office or status.</Empty> : (
              <DocTable
                docs={shown}
                columns={[
                  { key: 'code', label: 'Document code', render: codeLink },
                  { key: 'title', label: 'Document', render: (d) => d.title },
                  { key: 'by', label: 'Requestor', render: requesterName },
                  { key: 'office', label: 'Current office', render: holderLabel },
                  { key: 'status', label: 'Status', render: (d) => <StatusPill status={d.status} /> },
                ]}
                action={(d) => (
                  <Link className="row-link" to={`/app/documents/${d.id}`}>
                    {d.status === 'to_route' ? 'Route' : d.status === 'ready' ? 'Release' : 'View'}
                  </Link>
                )}
              />
            )}
          </section>
        </>
      )}
    </>
  );
}

export function ReleaseManagement() {
  const { state } = useApp();
  const loading = useFakeLoading();
  const ready = state.documents.filter((d) => d.status === 'ready');
  const released = state.documents.filter((d) => ['released', 'received'].includes(d.status));
  return (
    <>
      <PageHead crumb="CBIT Staff / Release management" title="Ready for the final handoff" lead="Record each release and notify the requestor." />
      {loading ? <Loading /> : (
        <>
          <section className="panel">
            <h2>Ready for release</h2>
            {ready.length === 0 ? <Empty title="Nothing to release">Documents appear here after their final approval.</Empty> : (
              <DocTable docs={ready}
                columns={[
                  { key: 'code', label: 'Document code', render: codeLink },
                  { key: 'title', label: 'Document', render: (d) => d.title },
                  { key: 'by', label: 'Requestor', render: requesterName },
                  { key: 'upd', label: 'Approved', render: (d) => fmtDate(d.updatedAt) },
                ]}
                action={(d) => <Link className="row-link" to={`/app/documents/${d.id}`}>Release</Link>} />
            )}
          </section>
          <section className="panel">
            <h2>Released</h2>
            {released.length === 0 ? <p className="muted">No released documents yet.</p> : (
              <DocTable docs={released}
                columns={[
                  { key: 'code', label: 'Document code', render: codeLink },
                  { key: 'title', label: 'Document', render: (d) => d.title },
                  { key: 'st', label: 'Status', render: (d) => <StatusPill status={d.status} /> },
                ]}
                action={(d) => <Link className="row-link" to={`/app/documents/${d.id}`}>View</Link>} />
            )}
          </section>
        </>
      )}
    </>
  );
}

export function AuditTrail() {
  const { state } = useApp();
  const loading = useFakeLoading();
  const [q, setQ] = useState('');
  const rows = state.documents
    .flatMap((d) => d.history.map((h) => ({ ...h, doc: d })))
    .filter((r) => !q || `${r.doc.id} ${r.by} ${r.action}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <PageHead crumb="CBIT Staff / Audit trail" title="History & audit trail" lead="Every submission, decision, and release, with name, office, and time." />
      <section className="panel">
        <div className="filters">
          <input type="search" placeholder="Search document code, person, or action" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search audit trail" />
        </div>
        {loading ? <Loading label="Loading audit trail…" /> : rows.length === 0 ? <Empty title="No matching entries" /> : (
          <ol className="history">
            {rows.map((r, i) => (
              <li key={i}>
                <strong><Link to={`/app/documents/${r.doc.id}`}>{r.doc.id}</Link> · {r.action}</strong>
                <span>{r.by} · {r.office}</span>
                <time>{fmtDateTime(r.at)}</time>
                {r.remarks && <p>“{r.remarks}”</p>}
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
