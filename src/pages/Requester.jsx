import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp, nextTrackingCode } from '../context/AppContext';
import { DOCUMENT_TYPES, DEPARTMENTS, STATUS } from '../data/mockData';
import { PageHead, StatCard, DocTable, StatusPill, Empty, Loading, useFakeLoading, codeLink, fmtDate } from '../components/ui';

export const MAX_MB = 10;
export const ALLOWED = ['pdf', 'docx'];

// Returns an error message, or '' when the file is acceptable.
export function checkFile(file) {
  if (!file) return 'Attach at least one file.';
  const ext = file.name.split('.').pop().toLowerCase();
  if (!ALLOWED.includes(ext)) return `“${file.name}” is a .${ext} file. Upload a PDF or DOCX file.`;
  if (file.size > MAX_MB * 1024 * 1024) return `“${file.name}” is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${MAX_MB} MB per attachment.`;
  return '';
}

function useMyDocs() {
  const { state, user } = useApp();
  return state.documents.filter((d) => d.requesterId === user.id);
}

function DocumentsTable({ docs, hideAction }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('recent');

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return docs
      .filter((d) => status === 'all' || d.status === status)
      .filter((d) => !term || d.id.toLowerCase().includes(term) || d.title.toLowerCase().includes(term))
      .sort((a, b) => (sort === 'recent' ? -1 : 1) * a.submittedAt.localeCompare(b.submittedAt));
  }, [docs, q, status, sort]);

  const actionFor = (d) => {
    const label = d.status === 'returned' ? 'Revise' : ['ready', 'released', 'received'].includes(d.status) ? 'View' : 'Track';
    return <Link className="row-link" to={`/app/documents/${d.id}`}>{label}</Link>;
  };

  return (
    <section className="panel">
      <h2>My documents</h2>
      <p className="muted">Track submissions and take the next step.</p>
      <div className="filters">
        <input type="search" placeholder="Search by title or document code" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search documents" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="recent">Recent</option>
          <option value="previous">Previous</option>
        </select>
      </div>
      {shown.length === 0 ? (
        <Empty title={docs.length ? 'No documents match your search' : 'You have no documents yet'}
          action={docs.length ? <button className="btn" onClick={() => { setQ(''); setStatus('all'); }}>Clear filters</button> : <Link className="btn btn-primary" to="/app/submit">Submit a document</Link>}>
          {docs.length ? 'Try another document code, title, or status.' : 'Submit your first request and track it here.'}
        </Empty>
      ) : (
        <DocTable
          docs={shown}
          columns={[
            { key: 'code', label: 'Document code', render: codeLink },
            { key: 'title', label: 'Document title', render: (d) => d.title },
            { key: 'date', label: 'Submitted', render: (d) => fmtDate(d.submittedAt) },
            { key: 'status', label: 'Status', render: (d) => <StatusPill status={d.status} /> },
          ]}
          action={hideAction ? undefined : actionFor}
        />
      )}
    </section>
  );
}

export function RequesterDashboard() {
  const { user } = useApp();
  const docs = useMyDocs();
  const loading = useFakeLoading();
  const count = (...s) => docs.filter((d) => s.includes(d.status)).length;
  const returned = docs.filter((d) => d.status === 'returned');
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHead crumb="Your workspace" title={`${greet}, ${user.name.split(' ')[0]}`} lead="Here’s where your documents stand today." />
      {loading ? <Loading /> : (
        <>
          <div className="stats">
            <StatCard label="Total submitted" value={docs.length} note="All academic requests" tone="navy" />
            <StatCard label="Pending" value={count('pending')} note="Awaiting initial review" tone="gold" />
            <StatCard label="Under review" value={count('under_review', 'to_route')} note="Moving through offices" tone="blue" />
            <StatCard label="Approved" value={count('ready', 'released', 'received')} note={`Including ${count('released', 'received')} released`} tone="green" />
            <StatCard label="Returned" value={returned.length} note="Revision needed" tone="red" />
          </div>
          <DocumentsTable docs={docs} hideAction />
        </>
      )}
    </>
  );
}

export function MyDocuments() {
  const docs = useMyDocs();
  const loading = useFakeLoading();
  return (
    <>
      <PageHead crumb="My documents" title="All my documents" lead="Every request you have submitted, recent first.">
        <Link className="btn btn-primary" to="/app/track">Track document</Link>
      </PageHead>
      {loading ? <Loading /> : <DocumentsTable docs={docs} />}
    </>
  );
}

const EMPTY_FORM = { title: '', type: '', department: '', description: '', recipient: 'Department Chairperson' };

export function SubmitDocument() {
  const { state, dispatch, user } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...EMPTY_FORM, department: user.department ?? '' });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onFile = (e) => {
    const f = e.target.files[0];
    const msg = checkFile(f);
    setErrors({ ...errors, file: msg });
    setFile(msg ? null : f);
  };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 5) e.title = 'Enter a title of at least 5 characters.';
    if (!form.type) e.type = 'Choose a document type.';
    if (!form.department) e.department = 'Choose your department.';
    if (form.description.trim().length < 15) e.description = 'Describe the purpose in at least 15 characters.';
    if (!file) e.file = errors.file || 'Attach a PDF or DOCX file (up to 10 MB).';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    const id = nextTrackingCode(state.documents);
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    dispatch({
      type: 'submit', id,
      data: { ...form, attachments: [{ name: file.name, size: +(file.size / 1048576).toFixed(1), dataUrl }] },
    });
    navigate(`/app/documents/${id}?submitted=1`);
  };

  const funded = form.type === 'Activity proposal' || form.type === 'Research request';

  return (
    <>
      <PageHead crumb="My documents / New submission" title="Submit a document" lead="Start a request. We’ll send it to the right reviewers and keep you informed." />
      <div className="two-col">
        <form className="panel form" onSubmit={submit} noValidate>
          <h2>Document information</h2>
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
          <Field label="Recipient / concerned office">
            <input value={`${form.recipient} · ${form.department || '—'}`} readOnly />
          </Field>
          <Field label="Attachment" error={errors.file} hint="PDF, DOCX · Up to 10 MB per attachment">
            <input type="file" accept=".pdf,.docx" onChange={onFile} />
          </Field>
          {file && <p className="ok">✓ {file.name} · {(file.size / 1048576).toFixed(1)} MB · Ready to upload</p>}
          <p className="muted">Your document code is generated after submission.</p>
          <div className="form-actions">
            <Link className="btn" to="/app">Cancel</Link>
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Submitting…' : 'Submit document'}</button>
          </div>
        </form>
        <aside className="panel">
          <h2>Your document’s route</h2>
          <p className="muted">Based on the selected document type</p>
          <ol className="route">
            <li>Department Chairperson</li>
            <li>College Dean</li>
            <li>CBIT Staff verification</li>
            {funded && <li>Finance → OVCF → Chancellor</li>}
            <li>CBIT release</li>
          </ol>
          <p className="muted">{funded ? 'Additional approvals apply to funded proposals.' : 'Certificates and endorsements follow a shorter route.'}</p>
        </aside>
      </div>
    </>
  );
}

export function Field({ label, error, hint, children }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      {label}
      {children}
      {hint && !error && <small className="hint">{hint}</small>}
      {error && <small className="error" role="alert">{error}</small>}
    </label>
  );
}
