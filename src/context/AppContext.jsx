import { createContext, useContext, useEffect, useReducer } from 'react';
import { DOCUMENTS, NOTIFICATIONS, USERS, OFFICES, BASE_ROUTE, ROUTE_TEMPLATES } from '../data/mockData';

const KEY = 'tracdoc-state-v3';
const seed = () => ({ documents: DOCUMENTS, notifications: NOTIFICATIONS, userId: null });

function load() {
  try {
    const saved = localStorage.getItem(KEY);
    if (!saved) return seed();
    const state = JSON.parse(saved);
    // Keep the user's own data, but add sample documents and scans that are new in the seed data.
    const byId = new Map(state.documents.map((d) => [d.id, d]));
    const merged = state.documents.map((d) => {
      const s0 = DOCUMENTS.find((x) => x.id === d.id);
      return s0?.scannedCopy && !d.scannedCopy ? { ...d, scannedCopy: s0.scannedCopy, releasedAt: s0.releasedAt } : d;
    });
    DOCUMENTS.forEach((d) => { if (!byId.has(d.id) && d.scannedCopy) merged.push(d); });
    // Keep the signed-in session across a refresh, but only if that account still exists and is active.
    const me = USERS.find((u) => u.id === state.userId);
    return { ...state, documents: merged, userId: me && me.active !== false ? me.id : null };
  } catch {
    return seed();
  }
}

// Offices that can be the requestor when CBIT Staff add a document for them. They have no login.
export const REQUEST_OFFICES = [
  { id: 'office-chancellor', name: 'Chancellor', role: 'requester' },
  { id: 'office-ovca', name: 'OVCA', role: 'requester' },
  { id: 'office-ovcf', name: 'OVCF', role: 'requester' },
  { id: 'office-vcaf', name: 'VCAF', role: 'requester' },
];
export const userById = (id) => USERS.find((u) => u.id === id) || REQUEST_OFFICES.find((o) => o.id === id);
// Prefer the account in the same department (for Department Heads), then any active account with the role.
const firstUserOf = (role, department) => {
  const active = USERS.filter((u) => u.role === role && u.active !== false);
  return active.find((u) => department && u.department === department) || active[0];
};
// Notify the first account for a role. If the role has no account, skip the notice instead of crashing.
const notifyRole = (state, role, docId, text, department) => {
  const u = firstUserOf(role, department);
  return u ? notify(state, u.id, docId, text) : state.notifications;
};

// Finance, OVCF and similar offices have no TracDoc account. CBIT Staff carry the document there
// and record that office's decision on its behalf.
export const isExternalOffice = (role) => !!role && !['requester', 'staff'].includes(role) && !firstUserOf(role);
const notifyOffice = (state, role, docId, title, text) => (isExternalOffice(role)
  ? notifyRole(state, 'staff', docId, `Waiting on ${OFFICES[role]}. Record their decision when you receive it: ${title}.`)
  : notifyRole(state, role, docId, text));

// Who holds the document right now (used by tables, queues and the timeline).
export function currentHolder(doc) {
  if (doc.status === 'returned') return 'requester';
  if (['to_route', 'ready', 'released'].includes(doc.status)) return 'staff';
  if (['received', 'archived'].includes(doc.status)) return null;
  return doc.route[doc.step];
}

// Next document code, e.g. TD-2026-0149. Computed before dispatch so the reducer stays pure.
export function nextTrackingCode(documents, docType = '') {
  const map = { 'Detailed Activity Design': 'DAD', 'Communication Letter': 'COMM', 'Request Form': 'RF', 'Certification': 'CERT', 'Memorandum': 'MEMO', 'Activity Accomplishment Report': 'ACRPT', 'Attendance Sheet': 'ATT', 'Activity Evaluation Form': 'EVAL' };
  const code = map[docType] || 'DOC';
  const nums = documents.map((d) => { const m = d.id.match(/-(\d{3})-\d{4}-REV\d+$/); return m ? Number(m[1]) : 0; });
  const next = Math.max(0, ...nums) + 1;
  return `MSUN-CBIT-${code}-${String(next).padStart(3, '0')}-${new Date().getFullYear()}-REV00`;
}

const now = () => new Date().toISOString();

function notify(state, userId, docId, text) {
  const n = { id: 'n' + Date.now() + Math.random().toString(16).slice(2, 6), userId, docId, text, at: now(), read: false };
  return [n, ...state.notifications];
}

function updateDoc(state, id, fn) {
  return state.documents.map((d) => (d.id === id ? { ...fn(d), updatedAt: now() } : d));
}

function reducer(state, action) {
  const me = userById(state.userId);
  const entry = (act, remarks = '') => ({ at: now(), by: me.name, office: me.role === 'requester' ? 'Requestor' : me.title, action: act, remarks });

  switch (action.type) {
    case 'login':
      return { ...state, userId: action.userId };
    case 'logout':
      return { ...state, userId: null };
    case 'reset':
      return { ...seed(), userId: state.userId };

    case 'submit': {
      const owner = action.requesterId ? userById(action.requesterId) : me; // staff can add a document for a requestor
      const doc = {
        ...action.data, id: action.id, requesterId: owner.id,
        submittedAt: now(), updatedAt: now(), route: [...BASE_ROUTE], step: 0, status: 'pending',
        remarks: 'Submission received. Your request will be reviewed in the order it was received.',
        history: [entry(action.requesterId ? `Added by CBIT Staff for ${owner.name}` : 'Submitted')],
      };
      let notifications = notify(state, owner.id, doc.id, `${doc.title} was submitted. Document code ${doc.id}.`);
      notifications = notifyRole({ notifications }, 'chair', doc.id, `New request awaiting your review: ${doc.title}.`, doc.department);
      return { ...state, documents: [doc, ...state.documents], notifications };
    }

    case 'approve': {
      const doc = state.documents.find((d) => d.id === action.id);
      const isLast = doc.step === doc.route.length - 1;
      const nextRole = doc.route[doc.step + 1];
      const status = isLast ? 'ready' : nextRole === 'staff' ? 'to_route' : 'under_review';
      const documents = updateDoc(state, doc.id, (d) => ({
        ...d, step: isLast ? d.step : d.step + 1, status, remarks: action.remarks || d.remarks,
        endorsementLetter: action.endorsementLetter || d.endorsementLetter || null,
        history: [...d.history, entry(action.office ? `Endorsed by ${OFFICES[action.office]} (recorded by CBIT Staff)` : isLast ? 'Final endorsement' : 'Endorsed & forwarded', action.remarks)],
      }));
      let notifications = notify(state, doc.requesterId, doc.id,
        isLast ? `${doc.title} received final endorsement and is ready for release.` : `${doc.title} moved to ${OFFICES[nextRole]}.`);
      notifications = isLast
        ? notifyRole({ notifications }, 'staff', doc.id, `${doc.title} is ready for release.`)
        : notifyOffice({ notifications }, nextRole, doc.id, doc.title, `New request awaiting your action: ${doc.title}.`);
      return { ...state, documents, notifications };
    }

    case 'return': {
      const doc = state.documents.find((d) => d.id === action.id);
      return {
        ...state,
        documents: updateDoc(state, doc.id, (d) => ({ ...d, status: 'returned', returnedBy: action.office || me.role, remarks: action.remarks, history: [...d.history, entry(action.office ? `Returned for revision by ${OFFICES[action.office]} (recorded by CBIT Staff)` : 'Returned for revision', action.remarks)] })),
        notifications: notify(state, doc.requesterId, doc.id, `${doc.title} was returned for revision by ${action.office ? OFFICES[action.office] : me.title}.`),
      };
    }

    case 'resubmit': {
      const doc = state.documents.find((d) => d.id === action.id);
      const holder = doc.route[doc.step];
      return {
        ...state,
        documents: updateDoc(state, doc.id, (d) => ({
          ...d, status: holder === 'staff' ? 'to_route' : 'under_review', attachments: action.attachments,
          remarks: action.note || 'Revised and resubmitted.', history: [...d.history, entry('Revised & resubmitted', action.note)],
        })),
        notifications: notifyRole(state, holder, doc.id, `${doc.title} was revised and resubmitted.`, doc.department),
      };
    }

    case 'route': {
      const doc = state.documents.find((d) => d.id === action.id);
      const tpl = ROUTE_TEMPLATES[action.template];
      const routine = tpl.offices.length === 0;
      const documents = updateDoc(state, doc.id, (d) => ({
        ...d, template: action.template, route: [...BASE_ROUTE, ...tpl.offices],
        step: routine ? d.step : d.step + 1, status: routine ? 'ready' : 'under_review',
        history: [...d.history, entry(`Verified · ${tpl.label}`, action.remarks)],
      }));
      let notifications = notify(state, doc.requesterId, doc.id,
        routine ? `${doc.title} is ready for release.` : `${doc.title} was verified and forwarded to ${OFFICES[tpl.offices[0]]}.`);
      if (!routine) notifications = notifyOffice({ notifications }, tpl.offices[0], doc.id, doc.title, `New request awaiting your action: ${doc.title}.`);
      return { ...state, documents, notifications };
    }

    case 'release': {
      const doc = state.documents.find((d) => d.id === action.id);
      return {
        ...state,
        documents: updateDoc(state, doc.id, (d) => ({ ...d, status: 'released', remarks: action.remarks, scannedCopy: action.scannedCopy || d.scannedCopy || null, releasedAt: action.releaseDate || now(), history: [...d.history, entry(`Released · ${action.method}`, action.remarks)] })),
        notifications: action.notify ? notify(state, doc.requesterId, doc.id, `${doc.title} has been released. ${action.remarks}`) : state.notifications,
      };
    }

    case 'confirmReceipt':
      return {
        ...state,
        documents: updateDoc(state, action.id, (d) => ({ ...d, status: 'received', remarks: 'Receipt confirmed by the requestor.', history: [...d.history, entry('Receipt confirmed')] })),
      };

    case 'importRecords': {
      const have = new Set(state.documents.map((d) => d.id.toUpperCase()));
      const added = action.records.filter((r) => !have.has(r.id.toUpperCase())).map((r) => ({
        id: r.id, title: r.content || r.title, type: r.type, department: '—', requesterId: null,
        description: r.title, attachments: [], imported: true,
        submittedAt: r.date, updatedAt: r.date, route: [], step: 0, status: 'archived',
        remarks: 'Imported from the Excel logbook.',
        history: [entry('Imported from Excel logbook', action.source)],
      }));
      return { ...state, documents: [...state.documents, ...added] };
    }

    case 'markRead':
      return { ...state, notifications: state.notifications.map((n) => (n.userId === state.userId && (!action.id || n.id === action.id) ? { ...n, read: true } : n)) };

    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: the app still works for this session */
    }
  }, [state]);

  const user = userById(state.userId);
  return <AppContext.Provider value={{ state, dispatch, user }}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);