import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp, currentHolder, userById } from '../context/AppContext';
import { OFFICES, ROUTE_TEMPLATES } from '../data/mockData';
import { PageHead, StatusPill, Journey, History, Empty, fmtDateTime, holderLabel } from '../components/ui';
import { Field, checkFile } from './Requester';

export function DocumentDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { state, user } = useApp();
  const doc = state.documents.find((d) => d.id === id);

  if (!doc) {
    return <Empty title={`No document with document code ${id}`} action={<Link className="btn" to="/app/track">Track another code</Link>}>Check the code and try again.</Empty>;
  }
  // Requestors can only open their own documents.
  if (user.role === 'requester' && doc.requesterId !== user.id) {
    return <Empty title="You can’t open this document">It belongs to another requestor.</Empty>;
  }

  const holder = currentHolder(doc);
  const isRequester = user.role === 'requester';
  let panel = null;
  if (isRequester && doc.status === 'returned') panel = <RevisePanel doc={doc} />;
  else if (isRequester && doc.status === 'released') panel = <ReceiptPanel doc={doc} />;
  else if (user.role === 'staff' && doc.status === 'to_route') panel = <RoutePanel doc={doc} />;
  else if (user.role === 'staff' && doc.status === 'ready') panel = <ReleasePanel doc={doc} />;
  else if (!isRequester && holder === user.role && ['pending', 'under_review'].includes(doc.status)) panel = <DecisionPanel doc={doc} />;

  return (
    <>
      <PageHead crumb={isRequester ? 'My documents / Tracking' : 'Document'} title={doc.title} lead={`${doc.id} · ${doc.type} · ${userById(doc.requesterId)?.name}`}>
        <StatusPill status={doc.status} />
      </PageHead>
      {params.get('submitted') && (
        <p className="alert alert-ok" role="status">✓ Document submitted. Document code <b>{doc.id}</b>. It is now with the Department Chairperson.</p>
      )}
      {doc.status === 'returned' && (
        <p className="alert alert-warn">↩ Returned by {OFFICES[doc.returnedBy ?? doc.route[doc.step]]}. Your document code stays the same when you revise.</p>
      )}
      <div className="two-col">
        <div>
          <section className="panel">
            <dl className="facts">
              <div><dt>Document type</dt><dd>{doc.type}</dd></div>
              <div><dt>Department</dt><dd>{doc.department}</dd></div>
              <div><dt>Date submitted</dt><dd>{fmtDateTime(doc.submittedAt)}</dd></div>
              <div><dt>Current office</dt><dd>{holderLabel(doc)}</dd></div>
              <div><dt>Last updated</dt><dd>{fmtDateTime(doc.updatedAt)}</dd></div>
              <div><dt>Attachments</dt><dd>
                {doc.attachments.map((a, i) => <div key={i}>{a.dataUrl ? <a href={a.dataUrl} download={a.name}>{a.name}</a> : a.name} ({a.size} MB)</div>)}
                {doc.endorsementLetter && <div><a href={doc.endorsementLetter.dataUrl} download={doc.endorsementLetter.name}>Endorsement: {doc.endorsementLetter.name}</a></div>}
              </dd></div>
            </dl>
            <h3>Purpose</h3>
            <p>{doc.description}</p>
            <h3>Remarks</h3>
            <p className="remarks">{doc.remarks}</p>
          </section>
          {panel}
          <section className="panel">
            <h2>Review history</h2>
            <History doc={doc} />
          </section>
        </div>
        <aside className="panel">
          <h2>Document journey</h2>
          <Journey doc={doc} />
        </aside>
      </div>
    </>
  );
}

function DecisionPanel({ doc }) {
  const { dispatch } = useApp();
  const navigate = useNavigate();
  const [remarks, setRemarks] = useState('');
  const [endorsementFile, setEndorsementFile] = useState(null);
  const [error, setError] = useState('');
  const isLast = doc.step === doc.route.length - 1;
  const isChair = doc.route[doc.step] === 'chair';
  const next = isLast ? 'CBIT Staff (release)' : OFFICES[doc.route[doc.step + 1]];

  const readFile = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const decide = async (type) => {
    if (type === 'return' && remarks.trim().length < 10) {
      setError('Explain what the requestor must change (at least 10 characters).');
      return;
    }
    if (type === 'approve' && isChair && !endorsementFile && !doc.endorsementLetter) {
      setError('Please upload the endorsement letter before approving and forwarding.');
      return;
    }
    let endorsementLetter;
    if (type === 'approve' && isChair && endorsementFile) {
      endorsementLetter = {
        name: endorsementFile.name,
        size: +(endorsementFile.size / 1048576).toFixed(1),
        dataUrl: await readFile(endorsementFile),
      };
    }
    dispatch({ type, id: doc.id, remarks: remarks.trim(), endorsementLetter });
    navigate('/app');
  };

  return (
    <section className="panel action-panel">
      <h2>Your decision</h2>
      {isChair && (
        <Field label="Endorsement letter (required before approval)" error={error && !endorsementFile && !doc.endorsementLetter ? error : ''} hint="PDF or DOCX · maximum 5 MB">
          <input type="file" accept=".pdf,.docx" onChange={(e) => { setEndorsementFile(e.target.files?.[0] || null); setError(''); }} />
        </Field>
      )}
      <Field label="Remarks / decision note" error={!isChair ? error : ''} hint="Required when returning a document.">
        <textarea rows="3" value={remarks} onChange={(e) => { setRemarks(e.target.value); setError(''); }} placeholder="e.g. Reviewed and endorsed. Supporting requirements are complete." />
      </Field>
      {error && isChair && <p className="error" role="alert">{error}</p>}
      <p className="muted">Next office: <b>{next}</b>. Your decision is saved to the audit trail.</p>
      <div className="form-actions">
        <button className="btn btn-danger" onClick={() => decide('return')}>Return for revision</button>
        <button className="btn btn-primary" onClick={() => decide('approve')}>{isLast ? 'Give final approval' : 'Approve & forward'}</button>
      </div>
    </section>
  );
}

function RoutePanel({ doc }) {
  const { dispatch } = useApp();
  const navigate = useNavigate();
  const [template, setTemplate] = useState(doc.type === 'Activity proposal' || doc.type === 'Research request' ? 'funded' : 'routine');
  const [checks, setChecks] = useState({ details: false, attachments: false });
  const [error, setError] = useState('');
  const tpl = ROUTE_TEMPLATES[template];

  const confirm = () => {
    if (!checks.details || !checks.attachments) return setError('Confirm both checks before forwarding.');
    dispatch({ type: 'route', id: doc.id, template });
    navigate('/app');
  };

  return (
    <section className="panel action-panel">
      <h2>Verify & route document</h2>
      <label className="check"><input type="checkbox" checked={checks.details} onChange={(e) => setChecks({ ...checks, details: e.target.checked })} /> Document details verified</label>
      <label className="check"><input type="checkbox" checked={checks.attachments} onChange={(e) => setChecks({ ...checks, attachments: e.target.checked })} /> Required attachments complete</label>
      <Field label="Routing template">
        <select value={template} onChange={(e) => setTemplate(e.target.value)}>
          {Object.entries(ROUTE_TEMPLATES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </Field>
      <ol className="route">
        {tpl.offices.map((o) => <li key={o}>{OFFICES[o]}</li>)}
        <li>Return to CBIT for release</li>
      </ol>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions"><button className="btn btn-primary" onClick={confirm}>Confirm & forward</button></div>
    </section>
  );
}

function ReleasePanel({ doc }) {
  const { dispatch } = useApp();
  const navigate = useNavigate();
  const [method, setMethod] = useState('Digital copy + collection at CBIT Office');
  const [remarks, setRemarks] = useState('Approved document is available. Bring your institutional ID when collecting the signed original.');
  const [notify, setNotify] = useState(true);
  return (
    <section className="panel action-panel">
      <h2>Record release</h2>
      <Field label="Release method">
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option>Digital copy + collection at CBIT Office</option>
          <option>Digital copy only</option>
          <option>Collection at CBIT Office only</option>
        </select>
      </Field>
      <Field label="Release remarks"><textarea rows="3" value={remarks} onChange={(e) => setRemarks(e.target.value)} /></Field>
      <label className="check"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Notify {userById(doc.requesterId)?.name} when the document is released</label>
      <div className="form-actions">
        <button className="btn btn-primary" onClick={() => { dispatch({ type: 'release', id: doc.id, method, remarks, notify }); navigate('/app/release'); }}>
          Record release & notify
        </button>
      </div>
    </section>
  );
}

function RevisePanel({ doc }) {
  const { dispatch } = useApp();
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const submit = () => {
    const msg = checkFile(file);
    if (msg) return setError(msg);
    dispatch({ type: 'resubmit', id: doc.id, note, attachments: [{ name: file.name, size: +(file.size / 1048576).toFixed(1) }] });
  };
  return (
    <section className="panel action-panel">
      <h2>Revise & resubmit</h2>
      <Field label="Updated attachment" error={error} hint="PDF, DOCX · Up to 10 MB">
        <input type="file" accept=".pdf,.docx" onChange={(e) => { setFile(e.target.files[0]); setError(''); }} />
      </Field>
      <Field label="Note to the reviewer (optional)"><textarea rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Added the itemized budget with the adviser’s endorsement." /></Field>
      <div className="form-actions"><button className="btn btn-primary" onClick={submit}>Resubmit document</button></div>
    </section>
  );
}

function ReceiptPanel({ doc }) {
  const { dispatch } = useApp();
  return (
    <section className="panel action-panel">
      <h2>Your document has been released</h2>
      <p>After you collect or download it, confirm receipt to close this request.</p>
      <div className="form-actions"><button className="btn btn-primary" onClick={() => dispatch({ type: 'confirmReceipt', id: doc.id })}>Confirm receipt</button></div>
    </section>
  );
}

export function Track() {
  const navigate = useNavigate();
  const { state } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!/^TD-\d{4}-\d{4}$/.test(c)) return setError('Use the format TD-2026-0148.');
    if (!state.documents.some((d) => d.id === c)) return setError(`No document found with document code ${c}.`);
    navigate(`/app/documents/${c}`);
  };
  return (
    <>
      <PageHead crumb="Track document" title="Track a document" lead="Enter a document code to see where the document is now." />
      <form className="panel form narrow" onSubmit={submit} noValidate>
        <Field label="Document code" error={error}>
          <input value={code} onChange={(e) => { setCode(e.target.value); setError(''); }} placeholder="TD-2026-0148" />
        </Field>
        <button className="btn btn-primary">Track document</button>
      </form>
    </>
  );
}

export function Notifications() {
  const { state, dispatch, user } = useApp();
  const mine = state.notifications.filter((n) => n.userId === user.id).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <PageHead crumb="Notifications" title="Notifications" lead="Updates on documents you submitted or need to act on.">
        {mine.some((n) => !n.read) && <button className="btn" onClick={() => dispatch({ type: 'markRead' })}>Mark all as read</button>}
      </PageHead>
      <section className="panel">
        {mine.length === 0 ? <Empty title="You’re all caught up">New updates will appear here.</Empty> : (
          <ul className="notes">
            {mine.map((n) => (
              <li key={n.id} className={n.read ? '' : 'unread'}>
                <Link to={`/app/documents/${n.docId}`} onClick={() => dispatch({ type: 'markRead', id: n.id })}>{n.text}</Link>
                <time>{fmtDateTime(n.at)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export function NotFound() {
  return (
    <div className="notfound">
      <h1>Page not found</h1>
      <p>The link may be wrong or the page was moved.</p>
      <Link className="btn btn-primary" to="/app">Go to your workspace</Link>
    </div>
  );
}
