import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp, currentHolder, userById } from '../context/AppContext';
import { STATUS } from '../data/mockData';
import { inScope } from '../auth/permissions';
import { PageHead, StatCard, DocTable, StatusPill, Empty, Loading, useFakeLoading, codeLink, fmtDate, holderLabel } from '../components/ui';

// Department Head: every document of their own department and where it is in the routing chain.
export function DepartmentDocuments() {
  const { state, user } = useApp();
  const loading = useFakeLoading();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');

  const docs = useMemo(() => state.documents.filter((d) => inScope(user, d)), [state.documents, user]);
  const count = (...s) => docs.filter((d) => s.includes(d.status)).length;
  const mine = docs.filter((d) => ['pending', 'under_review'].includes(d.status) && currentHolder(d) === user.role).length;

  const shown = docs
    .filter((d) => status === 'all' || d.status === status)
    .filter((d) => !q.trim() || [d.id, d.title].some((v) => v.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <>
      <PageHead crumb={`Department documents${user.department ? ` / ${user.department}` : ''}`} title="Department document processing" lead="Follow every request from your department, from submission to release." />
      {loading ? <Loading /> : (
        <>
          <div className="stats stats-6">
            <StatCard label="Total" value={docs.length} note="Department records" tone="navy" />
            <StatCard label="Awaiting you" value={mine} note="Your decision needed" tone="gold" />
            <StatCard label="In other offices" value={Math.max(0, count('pending', 'under_review', 'to_route') - mine)} note="Moving forward" tone="blue" />
            <StatCard label="Returned" value={count('returned')} note="With requestors" tone="red" />
            <StatCard label="Ready" value={count('ready')} note="Awaiting release" tone="green" />
            <StatCard label="Released" value={count('released', 'received')} note="Completed" tone="green" />
          </div>
          <section className="panel">
            <div className="filters-wide">
              <input className="grow" type="search" placeholder="Search document code or title" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search department documents" />
              <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                <option value="all">All statuses</option>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            {shown.length === 0 ? <Empty title="No documents found">Requests from your department appear here.</Empty> : (
              <DocTable
                docs={shown}
                columns={[
                  { key: 'code', label: 'Document code', render: codeLink },
                  { key: 'title', label: 'Document', render: (d) => d.title },
                  { key: 'by', label: 'Requestor', render: (d) => userById(d.requesterId)?.name || '—' },
                  { key: 'status', label: 'Status', render: (d) => <StatusPill status={d.status} /> },
                  { key: 'with', label: 'Currently with', render: holderLabel },
                  { key: 'upd', label: 'Updated', render: (d) => fmtDate(d.updatedAt) },
                ]}
                action={(d) => <Link className="row-link" to={`/app/documents/${d.id}`}>View</Link>}
              />
            )}
          </section>
        </>
      )}
    </>
  );
}
