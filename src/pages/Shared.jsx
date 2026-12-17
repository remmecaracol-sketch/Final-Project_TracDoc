import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp, currentHolder, userById, isExternalOffice } from '../context/AppContext';
import { OFFICES, ROUTE_TEMPLATES } from '../data/mockData';
import { PageHead, StatusPill, Journey, History, Empty, fmtDateTime, holderLabel } from '../components/ui';
import { Field, checkFile } from './Requester';
import { inScope } from '../auth/permissions';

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
  // Department Heads only see documents of their own department.
  if (!inScope(user, doc)) {
    return <Empty title="You can’t open this document">It belongs to another department.</Empty>;
  }

  const holder = currentHolder(doc);
  const isRequester = user.role === 'requester';
  let panel = null;
  if (isRequester && doc.status === 'returned') panel = <RevisePanel doc={doc} />;
  else if (isRequester && doc.status === 'released') panel = <ReceiptPanel doc={doc} />;
  else if (user.role === 'staff' && doc.status === 'to_route') panel = <RoutePanel doc={doc} />;
  else if (user.role === 'staff' && doc.status === 'ready') panel = <ReleasePanel doc={doc} />;
  else if (user.role === 'staff' && doc.status === 'under_review' && isExternalOffice(holder)) panel = <ExternalOfficePanel doc={doc} office={holder} />;
  const isReviewing = !isRequester && user.role !== 'staff' && holder === user.role && ['pending', 'under_review'].includes(doc.status);
  if (!panel && isReviewing) panel = <DecisionPanel doc={doc} />;
  // CBIT Staff get the same preview workspace as reviewers, with their own action form beside it.
  const isStaffView = user.role === 'staff' && (!!panel || allFiles(doc).length > 0);
  const inWorkspace = isReviewing || isStaffView;

  return (
    <>
      <PageHead crumb={isRequester ? 'My documents / Tracking' : 'Document'} title={doc.title} lead={`${doc.id} · ${doc.type} · ${userById(doc.requesterId)?.name || (doc.imported ? 'Imported record' : '—')}`}>
        {isReviewing ? <span className="pill pill-gold">Awaiting your review</span>
          : isStaffView && panel ? <span className="pill pill-gold">Awaiting your action</span>
          : <StatusPill status={doc.status} />}
      </PageHead>
      {params.get('submitted') && (
        <p className="alert alert-ok" role="status">✓ Document submitted. Document code <b>{doc.id}</b>. It is now with the Department Chairperson.</p>
      )}
      {doc.imported && (
        <p className="alert alert-warn">Imported record from the Excel logbook. Only the document code, content, date, and type were imported, so there is no file or review history.</p>
      )}
      {doc.status === 'returned' && (
        <p className="alert alert-warn">↩ Returned by {OFFICES[doc.returnedBy ?? doc.route[doc.step]]}. Your document code stays the same when you revise.</p>
      )}
      {isReviewing && panel}
      {isStaffView && <StaffWorkspace doc={doc}>{panel}</StaffWorkspace>}
      <div className="two-col">
        <div>
          <section className="panel">
            <dl className="facts">
              <div><dt>Document type</dt><dd>{doc.type}</dd></div>
              <div><dt>Department</dt><dd>{doc.department}</dd></div>
              <div><dt>Date submitted</dt><dd>{fmtDateTime(doc.submittedAt)}</dd></div>
              <div><dt>Current office</dt><dd>{holderLabel(doc)}</dd></div>
              <div><dt>Last updated</dt><dd>{fmtDateTime(doc.updatedAt)}</dd></div>
              {doc.releasedAt && <div><dt>Release date</dt><dd>{new Date(doc.releasedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</dd></div>}
              <div><dt>Attachments</dt><dd>
                {allFiles(doc).map((f, i) => (
                  <div key={i} className="file-line">
                    {f.dataUrl
                      ? <a href={f.dataUrl} download={f.name}>{f.label ? `${f.label}: ` : ''}{f.name}</a>
                      : <span>{f.label ? `${f.label}: ` : ''}{f.name}</span>}
                    {f.size != null && <small> ({f.size} MB)</small>}
                    {!f.dataUrl && <small className="muted"> · file not stored, ask the requestor to resubmit</small>}
                  </div>
                ))}
              </dd></div>
            </dl>
            <h3>Purpose</h3>
            <p>{doc.description}</p>
            <h3>Remarks</h3>
            <p className="remarks">{doc.remarks}</p>
          </section>
          {!inWorkspace && panel}
          {!inWorkspace && (
            <section className="panel">
              <h2>Review history</h2>
              <History doc={doc} />
            </section>
          )}
        </div>
        <aside className="panel">
          <h2>Document journey</h2>
          {doc.imported ? <p className="muted">Archived record. It did not go through TracDoc’s review route.</p> : <Journey doc={doc} />}
        </aside>
      </div>
    </>
  );
}

function DecisionPanel({ doc }) {
  const { user, dispatch } = useApp();
  const isOffice = user?.role === 'office';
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
    <section className="panel review-panel" aria-label="Review this document">
      <div className="review-grid">
        <DocPreview doc={doc} />
        <div className="review-side">
          <HistoryList doc={doc} />

          {isChair && (
            <Field label="Endorsement letter (required before approval)" error={error && !endorsementFile && !doc.endorsementLetter ? error : ''} hint="PDF or DOCX · maximum 5 MB">
              <input type="file" accept=".pdf,.docx" onChange={(e) => { setEndorsementFile(e.target.files?.[0] || null); setError(''); }} />
            </Field>
          )}

          <Field label="Remarks / decision note" error={!isChair ? error : ''} hint="Required when returning a document.">
            <textarea rows="4" value={remarks} onChange={(e) => { setRemarks(e.target.value); setError(''); }} placeholder="e.g. Reviewed and endorsed. Supporting requirements are complete." />
          </Field>
          {error && isChair && (endorsementFile || doc.endorsementLetter || remarks) && <p className="error" role="alert">{error}</p>}

          <div className="next-office">
            <span>Next office</span>
            <strong>{next}</strong>
            <small>Your decision is saved to the audit trail.</small>
          </div>
        </div>
      </div>
      <div className="review-actions">
        <button className="btn btn-outline" onClick={() => decide('return')}>{isOffice ? 'Return' : 'Return for revision'}</button>
        <button className="btn btn-primary btn-wide" onClick={() => decide('approve')}>{isOffice ? 'Mark as Received' : isLast ? 'Give final endorsement' : 'Endorse & forward'} <span aria-hidden="true">→</span></button>
      </div>
      <p className="review-foot">All decisions include your name, office, date, and review remarks.</p>
    </section>
  );
}

function HistoryList({ doc }) {
  return (
    <div>
      <h2>Review history</h2>
      <ul className="rv-history">
        {[...doc.history].reverse().map((h, i) => (
          <li key={i}>
            <span className="rv-check" aria-hidden="true">✓</span>
            <div>
              <strong>{h.action} by {h.by}</strong>
              <time>{shortDateTime(h.at)}</time>
              {h.remarks && <p>“{h.remarks}”</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Preview on the left, history and the action form on the right. Used by CBIT Staff.
function StaffWorkspace({ doc, children }) {
  return (
    <section className="panel review-panel" aria-label="Document workspace">
      <div className="review-grid">
        <DocPreview doc={doc} />
        <div className="review-side">
          <HistoryList doc={doc} />
          {children}
        </div>
      </div>
    </section>
  );
}

const shortDateTime = (iso) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
};

// Every file on the document: the attachments plus the Chairperson's endorsement letter.
const allFiles = (doc) => [
  ...(doc.attachments || []),
  ...(doc.endorsementLetter ? [{ ...doc.endorsementLetter, label: 'Endorsement' }] : []),
  ...(doc.scannedCopy ? [{ ...doc.scannedCopy, label: 'Scanned copy' }] : []),
];

// Renders a .docx in the page (scrollable, real layout) using docx-preview.
function DocxView({ blob }) {
  const ref = useRef(null);
  const [state, setState] = useState('loading');
  useEffect(() => {
    let cancelled = false;
    setState('loading');
    (async () => {
      try {
        const { renderAsync } = await import('docx-preview');
        if (cancelled || !ref.current) return;
        ref.current.innerHTML = '';
        await renderAsync(blob, ref.current, undefined, { inWrapper: true, ignoreWidth: false, ignoreHeight: false, breakPages: true });
        const wrapper = ref.current.querySelector('.docx-wrapper');
        const page = ref.current.querySelector('section.docx');
        if (wrapper && page && page.offsetWidth) {
          wrapper.style.zoom = Math.min(1, (ref.current.clientWidth - 8) / (page.offsetWidth + 60));
        }
        if (!cancelled) setState('ready');
      } catch {
        if (!cancelled) setState('error');
      }
    })();
    return () => { cancelled = true; };
  }, [blob]);
  return (
    <div className="dp-scroll">
      {state === 'loading' && <p className="dp-note">Loading preview…</p>}
      {state === 'error' && <p className="dp-note">This file couldn’t be previewed. Use Download to open it.</p>}
      <div ref={ref} className="dp-docx" />
    </div>
  );
}

// Left side of the review screen: the exact uploaded file, scrollable. Switch files with the tabs.
function DocPreview({ doc }) {
  const files = allFiles(doc);
  const [idx, setIdx] = useState(0);
  const file = files[Math.min(idx, files.length - 1)];
  const ext = (file?.name || '').split('.').pop().toLowerCase();
  const [blob, setBlob] = useState(null);

  useEffect(() => {
    setBlob(null);
    if (!file?.dataUrl) return undefined;
    let cancelled = false;
    fetch(file.dataUrl).then((r) => r.blob()).then((b) => { if (!cancelled) setBlob(b); }).catch(() => {});
    return () => { cancelled = true; };
  }, [file?.dataUrl]);

  const pdfUrl = useMemo(() => (blob && ext === 'pdf' ? URL.createObjectURL(new Blob([blob], { type: 'application/pdf' })) : ''), [blob, ext]);
  useEffect(() => () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl); }, [pdfUrl]);

  return (
    <div className="doc-preview">
      {files.length > 1 && (
        <div className="dp-tabs" role="tablist">
          {files.map((f, i) => (
            <button key={i} role="tab" aria-selected={i === idx} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)}>
              {f.label ? `${f.label}: ` : ''}{f.name}
            </button>
          ))}
        </div>
      )}
      <div className="dp-bar">
        <span className="dp-name">{file?.name || 'No file attached'}</span>
        {file?.dataUrl && <a href={file.dataUrl} download={file.name}>Download</a>}
      </div>
      {!file?.dataUrl ? (
        <div className="dp-stage">
          <article className="dp-paper" aria-label="Document summary">
            <p className="dp-college">College of Business and<br />Information Technology</p>
            <hr />
            <h3 className="dp-type">{doc.type}</h3>
            <p className="dp-title">{doc.title}</p>
            <p className="dp-label">Purpose</p>
            <p className="dp-text">{doc.description}</p>
          </article>
          <p className="dp-note">The original file wasn’t saved for this document, so only the summary is shown. Ask the requestor to resubmit it.</p>
        </div>
      ) : ext === 'pdf' ? (
        pdfUrl ? <iframe className="dp-frame" src={pdfUrl} title={`Preview of ${file.name}`} /> : <p className="dp-note dp-pad">Loading preview…</p>
      ) : ext === 'docx' ? (
        blob ? <DocxView blob={blob} /> : <p className="dp-note dp-pad">Loading preview…</p>
      ) : (
        <p className="dp-note dp-pad">Preview isn’t available for this file type. Use Download to open it.</p>
      )}
    </div>
  );
}

// Offices without a TracDoc account (Finance, OVCF): CBIT Staff record the decision they bring back.
function ExternalOfficePanel({ doc, office }) {
  const { user, dispatch } = useApp();
  const isOffice = user?.role === 'office';
  const navigate = useNavigate();
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const isLast = doc.step === doc.route.length - 1;
  const next = isLast ? 'CBIT Staff (release)' : OFFICES[doc.route[doc.step + 1]];

  const decide = (type) => {
    if (type === 'return' && remarks.trim().length < 10) return setError('Explain what the requestor must change (at least 10 characters).');
    dispatch({ type, id: doc.id, office, remarks: remarks.trim() });
    navigate('/app');
  };

  return (
    <section className="panel action-panel">
      <h2>Record {OFFICES[office]} decision</h2>
      <p className="muted">The {OFFICES[office]} does not use TracDoc. Record what they decided once the document comes back to you.</p>
      <Field label="Remarks / decision note" error={error} hint="Required when the office returns the document.">
        <textarea rows="3" value={remarks} onChange={(e) => { setRemarks(e.target.value); setError(''); }} placeholder="e.g. Budget approved and signed by the Finance Office." />
      </Field>
      <div className="next-office"><span>Next office</span><strong>{next}</strong></div>
      <div className="review-actions">
        <button className="btn btn-outline" onClick={() => decide('return')}>Office returned it</button>
        <button className="btn btn-primary" onClick={() => decide('approve')}>Office approved →</button>
      </div>
    </section>
  );
}

function RoutePanel({ doc }) {
  const { user, dispatch } = useApp();
  const isOffice = user?.role === 'office';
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

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function ReleasePanel({ doc }) {
  const { user, dispatch } = useApp();
  const isOffice = user?.role === 'office';
  const navigate = useNavigate();
  const [scan, setScan] = useState(null);
  const [date, setDate] = useState(todayISO());
  const [method, setMethod] = useState('Digital copy + collection at CBIT Office');
  const [remarks, setRemarks] = useState('Endorsed document is available. Bring your institutional ID when collecting the signed original.');
  const [notify, setNotify] = useState(true);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const pick = (f) => {
    setScan(f || null);
    setErrors((e) => ({ ...e, scan: '' }));
  };

  const submit = async () => {
    const e = {};
    if (!scan) e.scan = 'Upload the scanned, signed copy before releasing.';
    else if (!/\.pdf$/i.test(scan.name)) e.scan = 'The scanned copy must be a PDF file.';
    else if (scan.size > 10 * 1024 * 1024) e.scan = `“${scan.name}” is ${(scan.size / 1048576).toFixed(1)} MB. The limit is 10 MB.`;
    if (!date) e.date = 'Choose the release date.';
    else if (date > todayISO()) e.date = 'The release date can’t be in the future.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(scan);
    });
    dispatch({
      type: 'release', id: doc.id, method, remarks, notify,
      releaseDate: new Date(`${date}T12:00:00`).toISOString(),
      scannedCopy: { name: scan.name, size: +(scan.size / 1048576).toFixed(1), dataUrl },
    });
    navigate('/app/release');
  };

  return (
    <section className="panel action-panel">
      <h2>Record release</h2>
      <Field label="Scanned signed copy (required)" error={errors.scan} hint="PDF · maximum 10 MB. This is the final, signed document saved to the records.">
        <input type="file" accept=".pdf" onChange={(e) => pick(e.target.files?.[0])} />
      </Field>
      <div className="row">
        <Field label="Release date" error={errors.date}>
          <input type="date" value={date} max={todayISO()} onChange={(e) => { setDate(e.target.value); setErrors((x) => ({ ...x, date: '' })); }} />
        </Field>
        <Field label="Release method">
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option>Digital copy + collection at CBIT Office</option>
            <option>Digital copy only</option>
            <option>Collection at CBIT Office only</option>
          </select>
        </Field>
      </div>
      <Field label="Release remarks"><textarea rows="3" value={remarks} onChange={(e) => setRemarks(e.target.value)} /></Field>
      <label className="check"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Notify {userById(doc.requesterId)?.name} when the document is released</label>
      <div className="form-actions">
        <button className="btn btn-primary" disabled={saving} onClick={submit}>
          {saving ? 'Saving…' : 'Record release & notify'}
        </button>
      </div>
    </section>
  );
}

function RevisePanel({ doc }) {
  const { user, dispatch } = useApp();
  const isOffice = user?.role === 'office';
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const submit = async () => {
    const msg = checkFile(file);
    if (msg) return setError(msg);
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    dispatch({ type: 'resubmit', id: doc.id, note, attachments: [{ name: file.name, size: +(file.size / 1048576).toFixed(1), dataUrl }] });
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
  const { user, dispatch } = useApp();
  const isOffice = user?.role === 'office';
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
