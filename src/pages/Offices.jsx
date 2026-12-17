import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp, currentHolder, userById, nextTrackingCode } from '../context/AppContext';
import { OFFICES, STATUS, DOCUMENT_TYPES, DEPARTMENTS, USERS } from '../data/mockData';
import { inScope } from '../auth/permissions';
import { Field, checkFile } from './Requester';
import { PageHead, StatCard, DocTable, StatusPill, Empty, Loading, useFakeLoading, codeLink, fmtDate, fmtDateTime, holderLabel, PdfViewer } from '../components/ui';

const requesterName = (d) => userById(d.requesterId)?.name || (d.imported ? 'Imported record' : '—');
const typeOptions = (docs) => [...new Set([...DOCUMENT_TYPES, ...docs.map((d) => d.type)])];

// Chairperson, Dean, Finance, OVCF and Chancellor share this queue.
export function ReviewQueue() {
  const { state, user } = useApp();
  const loading = useFakeLoading();
  const queue = state.documents
    .filter((d) => ['pending', 'under_review'].includes(d.status) && currentHolder(d) === user.role && inScope(user, d))
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  const mine = state.documents.flatMap((d) => d.history.filter((h) => h.by === user.name).map((h) => ({ ...h, doc: d })));
  const approved = mine.filter((h) => h.action.startsWith('Endorsed') || h.action === 'Final endorsement').length;
  const returned = mine.filter((h) => h.action.startsWith('Returned')).length;

  return (
    <>
      <PageHead crumb={user.department && user.role === 'chair' ? `Review workspace / ${user.department}` : 'Review workspace'} title={`${OFFICES[user.role]} review`} lead="Review each request, record your decision, and keep the next office informed." />
      {loading ? <Loading /> : (
        <>
          <div className="stats stats-3">
            <StatCard label="Awaiting review" value={queue.length} note="Oldest received first" tone="gold" />
            <StatCard label="Endorsed & forwarded" value={approved} note="Recorded in the audit trail" tone="green" />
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
  const [type, setType] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const docs = state.documents;
  const count = (...s) => docs.filter((d) => s.includes(d.status)).length;

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return docs
      .filter((d) => status === 'all' || d.status === status)
      .filter((d) => office === 'all' || currentHolder(d) === office)
      .filter((d) => type === 'all' || d.type === type)
      .filter((d) => !from || d.submittedAt.slice(0, 10) >= from)
      .filter((d) => !to || d.submittedAt.slice(0, 10) <= to)
      .filter((d) => !t || [d.id, d.title, requesterName(d)].some((v) => v.toLowerCase().includes(t)))
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [docs, q, office, status, type, from, to]);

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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <h2>All documents</h2>
                <p className="muted">{shown.length} of {docs.length} records</p>
              </div>
              <Link className="btn btn-primary" to="/app/add">+ Add document</Link>
            </div>
            <div className="filters-wide">
              <input type="search" className="grow" placeholder="Search document code, title, or requestor" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
              <select value={office} onChange={(e) => setOffice(e.target.value)} aria-label="Filter by office">
                <option value="all">All offices</option>
                {Object.entries(OFFICES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                <option value="all">All statuses</option>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
              <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by document type">
                <option value="all">All types</option>
                {typeOptions(docs).map((t) => <option key={t}>{t}</option>)}
              </select>
              <label className="date-f">From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
              <label className="date-f">To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
              {(q || office !== 'all' || status !== 'all' || type !== 'all' || from || to) && (
                <button className="btn" onClick={() => { setQ(''); setOffice('all'); setStatus('all'); setType('all'); setFrom(''); setTo(''); }}>Clear</button>
              )}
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
            {ready.length === 0 ? <Empty title="Nothing to release">Documents appear here after their final endorsement.</Empty> : (
              <DocTable docs={ready}
                columns={[
                  { key: 'code', label: 'Document code', render: codeLink },
                  { key: 'title', label: 'Document', render: (d) => d.title },
                  { key: 'by', label: 'Requestor', render: requesterName },
                  { key: 'upd', label: 'Endorsed', render: (d) => fmtDate(d.updatedAt) },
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

// Released documents that have a scanned, signed copy. Used for audits and retrieval.
export function RecordsArchive() {
  const { state } = useApp();
  const loading = useFakeLoading();
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [viewing, setViewing] = useState(null);
  const all = useMemo(() => state.documents.filter((d) => d.scannedCopy), [state.documents]);
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    const day = (d) => (d.releasedAt || d.updatedAt).slice(0, 10);
    return all
      .filter((d) => type === 'all' || d.type === type)
      .filter((d) => !from || day(d) >= from)
      .filter((d) => !to || day(d) <= to)
      .filter((d) => !t || [d.id, d.title, requesterName(d), d.scannedCopy.name].some((v) => (v || '').toLowerCase().includes(t)))
      .sort((a, b) => (b.releasedAt || b.updatedAt).localeCompare(a.releasedAt || a.updatedAt));
  }, [all, q, type, from, to]);

  return (
    <>
      <PageHead crumb="CBIT Staff / Records archive" title="Scanned records" lead="Signed, released documents saved with their scanned copy. Search by code, type, or release date." />
      {loading ? <Loading label="Loading records…" /> : (
        <section className="panel">
          <p className="muted">{rows.length} of {all.length} scanned records</p>
          <div className="filters-wide">
            <input type="search" className="grow" placeholder="Search code, title, requestor, or file name" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search records" />
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by document type">
              <option value="all">All types</option>
              {typeOptions(state.documents).map((t) => <option key={t}>{t}</option>)}
            </select>
            <label className="date-f">From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
            <label className="date-f">To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          </div>
          {rows.length === 0 ? (
            <Empty title={all.length === 0 ? 'No scanned records yet' : 'No records match these filters'}>
              {all.length === 0 ? 'Upload the scanned signed copy when you record a release and it will be listed here.' : 'Clear the search or change the type or dates.'}
            </Empty>
          ) : (
            <DocTable
              docs={rows}
              columns={[
                { key: 'code', label: 'Document code', render: codeLink },
                { key: 'title', label: 'Document', render: (d) => d.title },
                { key: 'type', label: 'Type', render: (d) => d.type },
                { key: 'by', label: 'Requestor', render: requesterName },
                { key: 'rel', label: 'Release date', render: (d) => fmtDate(d.releasedAt || d.updatedAt) },
              ]}
              action={(d) => (
                <span className="scan-links">
                  <button className="link-act" onClick={() => setViewing(d)}>View scan</button>
                  <a href={d.scannedCopy.dataUrl} download={d.scannedCopy.name}>Download</a>
                </span>
              )}
            />
          )}
        </section>
      )}
      {viewing && <PdfViewer file={viewing.scannedCopy} title={`${viewing.id} · ${viewing.title}`} onClose={() => setViewing(null)} />}
    </>
  );
}

// ---------- Import old records from the Excel logbook (FR-015, FR-016) ----------
const FIELDS = [
  { key: 'code', label: 'Document code', re: /code|control|^\s*(doc(ument)?\.?\s*)?(no\.?|number|#)\s*$/i },
  { key: 'content', label: 'Content', re: /content|title|subject|description|particular|document\s*name|document$/i },
  { key: 'date', label: 'Date', re: /date/i },
  { key: 'type', label: 'Document type', re: /type|kind|category/i },
];

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((v) => String(v).trim() !== ''));
}

async function readRows(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'csv') return parseCsv(await file.text());
  if (ext === 'xlsx') {
    const mod = await import('read-excel-file');
    const read = mod.default || mod.readXlsxFile;
    return (await read(file)).filter((r) => r.some((v) => v !== null && String(v).trim() !== ''));
  }
  throw new Error('Upload an .xlsx or .csv file. Older .xls files must be saved as .xlsx first.');
}

function toDate(v) {
  if (v === null || v === undefined || v === '') return null;
  if (v instanceof Date) return isNaN(v) ? null : v;
  if (typeof v === 'number') return new Date(Math.round((v - 25569) * 86400 * 1000)); // Excel serial
  const s = String(v).trim();
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/); // MM/DD/YYYY
  const d = m ? new Date(+(m[3].length === 2 ? '20' + m[3] : m[3]), +m[1] - 1, +m[2]) : new Date(s);
  return isNaN(d) ? null : d;
}

export function ImportRecords() {
  const { state, dispatch } = useApp();
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState(null); // header + data rows
  const [map, setMap] = useState({ code: -1, content: -1, date: -1, type: -1 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const onFile = async (f) => {
    setError(''); setRows(null); setDone(null); setFile(f || null);
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) return setError('The file is larger than 10 MB.');
    setBusy(true);
    try {
      const data = await readRows(f);
      if (data.length < 2) throw new Error('No records found. The first row must be the column headings, followed by the records.');
      const head = data[0].map((h) => String(h ?? '').trim());
      const next = { code: -1, content: -1, date: -1, type: -1 };
      FIELDS.forEach((fld) => { next[fld.key] = head.findIndex((h, i) => h && fld.re.test(h) && !Object.values(next).includes(i)); });
      setMap(next);
      setRows(data);
    } catch (e) {
      setError(e.message || 'This file couldn’t be read.');
    } finally { setBusy(false); }
  };

  const parsed = useMemo(() => {
    if (!rows) return null;
    const existing = new Set(state.documents.map((d) => d.id.toUpperCase()));
    const seen = new Set();
    return rows.slice(1).map((r, i) => {
      const get = (k) => (map[k] >= 0 ? r[map[k]] : null);
      const code = String(get('code') ?? '').trim().toUpperCase();
      const content = String(get('content') ?? '').trim();
      const date = toDate(get('date'));
      const type = String(get('type') ?? '').trim() || 'Other';
      let problem = '';
      if (!code) problem = 'Missing document code';
      else if (!content) problem = 'Missing content';
      else if (!date) problem = 'Missing or invalid date';
      else if (existing.has(code)) problem = 'Code already in TracDoc';
      else if (seen.has(code)) problem = 'Duplicate code in this file';
      if (code) seen.add(code);
      return { line: i + 2, code, content, date, type, problem };
    });
  }, [rows, map, state.documents]);

  const good = parsed?.filter((r) => !r.problem) ?? [];
  const bad = parsed?.filter((r) => r.problem) ?? [];
  const mapped = map.code >= 0 && map.content >= 0 && map.date >= 0;
  const head = rows ? rows[0].map((h, i) => String(h ?? '').trim() || `Column ${i + 1}`) : [];

  const run = () => {
    dispatch({
      type: 'importRecords',
      source: file.name,
      records: good.map((r) => ({ id: r.code, title: r.content, type: r.type, date: r.date.toISOString() })),
    });
    setDone({ imported: good.length, skipped: bad.length });
    setRows(null); setFile(null);
  };

  const template = () => {
    const blob = new Blob(['Document code,Content,Date,Document type\nCBIT-2024-001,Faculty service certification,2024-03-15,Certificate\n'], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'tracdoc-import-template.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <>
      <PageHead crumb="CBIT Staff / Import records" title="Import old records" lead="Bring the Excel logbook into TracDoc as archived records. Only the document code, content, date, and type are imported." />
      {done && (
        <p className="alert alert-ok" role="status">
          ✓ Imported {done.imported} record{done.imported === 1 ? '' : 's'}{done.skipped ? `. ${done.skipped} row${done.skipped === 1 ? ' was' : 's were'} skipped.` : '.'}{' '}
          <Link to="/app">Open the document register</Link> to search them with the new documents.
        </p>
      )}
      <section className="panel">
        <h2>1. Choose the Excel file</h2>
        <p className="muted">.xlsx or .csv, up to 10 MB. The first row must be the column headings.</p>
        <input type="file" accept=".xlsx,.csv" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Excel or CSV file" />
        <p className="muted"><button className="link-act" onClick={template}>Download a CSV template</button></p>
        {busy && <Loading label="Reading file…" />}
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      {parsed && (
        <>
          <section className="panel">
            <h2>2. Match the columns</h2>
            <div className="map-grid">
              {FIELDS.map((f) => (
                <label key={f.key} className="field">
                  {f.label}{f.key !== 'type' && ' *'}
                  <select value={map[f.key]} onChange={(e) => setMap({ ...map, [f.key]: +e.target.value })}>
                    <option value={-1}>{f.key === 'type' ? 'None (use “Other”)' : 'Choose a column'}</option>
                    {head.map((h, i) => <option key={i} value={i}>{h}</option>)}
                  </select>
                </label>
              ))}
            </div>
            {!mapped && <p className="error" role="alert">Choose a column for the document code, content, and date.</p>}
          </section>

          {mapped && (
            <section className="panel">
              <h2>3. Check and import</h2>
              <p><b>{good.length}</b> ready to import · <b>{bad.length}</b> will be skipped · {parsed.length} rows in the file</p>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Row</th><th>Document code</th><th>Content</th><th>Date</th><th>Type</th><th>Result</th></tr></thead>
                  <tbody>
                    {[...bad, ...good].slice(0, 100).map((r) => (
                      <tr key={r.line}>
                        <td data-label="Row">{r.line}</td>
                        <td data-label="Document code">{r.code || '—'}</td>
                        <td data-label="Content">{r.content || '—'}</td>
                        <td data-label="Date">{r.date ? fmtDate(r.date.toISOString()) : '—'}</td>
                        <td data-label="Type">{r.type}</td>
                        <td data-label="Result">{r.problem ? <span className="pill pill-red">{r.problem}</span> : <span className="pill pill-green">Ready</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsed.length > 100 && <p className="muted">Showing 100 of {parsed.length} rows. Rows with problems are listed first.</p>}
              <div className="form-actions">
                <button className="btn btn-primary" disabled={good.length === 0} onClick={run}>
                  Import {good.length} record{good.length === 1 ? '' : 's'}
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}

// CBIT Staff add a document for a requestor (for example a paper copy handed in at the office).
export function StaffAddDocument() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const requesters = USERS.filter((u) => u.role === 'requester' && u.active !== false);
  const [requesterId, setRequesterId] = useState('');
  const [form, setForm] = useState({ title: '', type: '', department: '', description: '', recipient: 'Department Chairperson' });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickRequester = (e) => {
    const id = e.target.value;
    setRequesterId(id);
    const u = userById(id);
    if (u?.department && !form.department) setForm({ ...form, department: u.department });
  };

  const onFile = (e) => {
    const f = e.target.files[0];
    const msg = f ? checkFile(f) : '';
    setErrors({ ...errors, file: msg });
    setFile(msg ? null : f || null);
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const er = {};
    if (!requesterId) er.requester = 'Choose who this document is for.';
    if (form.title.trim().length < 5) er.title = 'Enter a title of at least 5 characters.';
    if (!form.type) er.type = 'Choose a document type.';
    if (!form.department) er.department = 'Choose a department.';
    if (form.description.trim().length < 15) er.description = 'Describe the purpose in at least 15 characters.';
    if (!file) er.file = errors.file || 'Attach a PDF or DOCX file (up to 10 MB).';
    setErrors(er);
    if (Object.keys(er).length) return;
    setSaving(true);
    const id = nextTrackingCode(state.documents);
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    dispatch({
      type: 'submit', id, requesterId,
      data: { ...form, attachments: [{ name: file.name, size: +(file.size / 1048576).toFixed(1), dataUrl }] },
    });
    navigate(`/app/documents/${id}?submitted=1`);
  };

  return (
    <>
      <PageHead crumb="CBIT Staff / Add document" title="Add a document" lead="Record a document for a requestor. It gets a document code and goes to the Department Chairperson." />
      <div className="two-col">
        <form className="panel form" onSubmit={submit} noValidate>
          <h2>Document information</h2>
          <Field label="Requestor" error={errors.requester}>
            <select value={requesterId} onChange={pickRequester}>
              <option value="">Choose a requestor</option>
              {requesters.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </Field>
          <Field label="Document title" error={errors.title}>
            <input value={form.title} onChange={set('title')} placeholder="e.g. Student leadership seminar" />
          </Field>
          <div className="row">
            <Field label="Document type" error={errors.type}>
              <select value={form.type} onChange={set('type')}>
                <option value="">Choose a type</option>
                {DOCUMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Department" error={errors.department}>
              <select value={form.department} onChange={set('department')}>
                <option value="">Choose a department</option>
                {DEPARTMENTS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Description / purpose" error={errors.description}>
            <textarea rows="4" value={form.description} onChange={set('description')} />
          </Field>
          <Field label="Attachment" error={errors.file} hint="PDF, DOCX · Up to 10 MB">
            <input type="file" accept=".pdf,.docx" onChange={onFile} />
          </Field>
          {file && <p className="ok">✓ {file.name} · {(file.size / 1048576).toFixed(1)} MB · Ready to upload</p>}
          <p className="muted">The document code is generated after you save. The audit trail will show that CBIT Staff added it for the requestor.</p>
          <div className="form-actions">
            <Link className="btn" to="/app">Cancel</Link>
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Add document'}</button>
          </div>
        </form>
        <aside className="panel">
          <h2>What happens next</h2>
          <ol className="route">
            <li>Department Chairperson</li>
            <li>College Dean</li>
            <li>CBIT Staff verification</li>
          </ol>
          <p className="muted">Finance, OVCF and Chancellor approvals are added when you verify the document.</p>
        </aside>
      </div>
    </>
  );
}