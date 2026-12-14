import { createContext, useContext, useEffect, useReducer } from 'react';
import { DOCUMENTS, NOTIFICATIONS, USERS, OFFICES, BASE_ROUTE, ROUTE_TEMPLATES } from '../data/mockData';

const KEY = 'tracdoc-state-v1';
const seed = () => ({ documents: DOCUMENTS, notifications: NOTIFICATIONS, userId: null });

function load() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : seed();
  } catch {
    return seed();
  }
}

export const userById = (id) => USERS.find((u) => u.id === id);
const firstUserOf = (role) => USERS.find((u) => u.role === role);

// Who holds the document right now (used by tables, queues and the timeline).
export function currentHolder(doc) {
  if (doc.status === 'returned') return 'requester';
  if (['to_route', 'ready', 'released'].includes(doc.status)) return 'staff';
  if (doc.status === 'received') return null;
  return doc.route[doc.step];
}

// Next document code, e.g. TD-2026-0149. Computed before dispatch so the reducer stays pure.
export function nextTrackingCode(documents) {
  const next = Math.max(0, ...documents.map((d) => Number(d.id.slice(-4)))) + 1;
  return `TD-${new Date().getFullYear()}-${String(next).padStart(4, '0')}`;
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
      const doc = {
        ...action.data, id: action.id, requesterId: me.id,
        submittedAt: now(), updatedAt: now(), route: [...BASE_ROUTE], step: 0, status: 'pending',
        remarks: 'Submission received. Your request will be reviewed in the order it was received.',
        history: [entry('Submitted')],
      };
      let notifications = notify(state, me.id, doc.id, `${doc.title} was submitted. Document code ${doc.id}.`);
      notifications = notify({ notifications }, firstUserOf('chair').id, doc.id, `New request awaiting your review: ${doc.title}.`);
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
        history: [...d.history, entry(isLast ? 'Final approval' : 'Approved & forwarded', action.remarks)],
      }));
      let notifications = notify(state, doc.requesterId, doc.id,
        isLast ? `${doc.title} received final approval and is ready for release.` : `${doc.title} moved to ${OFFICES[nextRole]}.`);
      notifications = notify({ notifications }, firstUserOf(isLast ? 'staff' : nextRole).id, doc.id,
        isLast ? `${doc.title} is ready for release.` : `New request awaiting your action: ${doc.title}.`);
      return { ...state, documents, notifications };
    }

    case 'return': {
      const doc = state.documents.find((d) => d.id === action.id);
      return {
        ...state,
        documents: updateDoc(state, doc.id, (d) => ({ ...d, status: 'returned', returnedBy: me.role, remarks: action.remarks, history: [...d.history, entry('Returned for revision', action.remarks)] })),
        notifications: notify(state, doc.requesterId, doc.id, `${doc.title} was returned for revision by ${me.title}.`),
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
        notifications: notify(state, firstUserOf(holder).id, doc.id, `${doc.title} was revised and resubmitted.`),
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
      if (!routine) notifications = notify({ notifications }, firstUserOf(tpl.offices[0]).id, doc.id, `New request awaiting your action: ${doc.title}.`);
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

    // CBIT Staff records a document on behalf of a requestor (e.g. a paper request handed in at the office).
    case 'staffAdd': {
      const requester = userById(action.data.requesterId);
      const doc = {
        ...action.data, id: action.id,
        submittedAt: now(), updatedAt: now(), route: [...BASE_ROUTE], step: 0, status: 'pending',
        remarks: 'Document received and recorded by CBIT Staff. It will be reviewed in the order it was received.',
        history: [entry('Added by CBIT Staff')],
      };
      let notifications = notify(state, requester.id, doc.id, `${doc.title} was recorded by CBIT Staff. Document code ${doc.id}.`);
      notifications = notify({ notifications }, firstUserOf('chair').id, doc.id, `New request awaiting your review: ${doc.title}.`);
      return { ...state, documents: [doc, ...state.documents], notifications };
    }

    // CBIT Staff adds or replaces the scanned copy of any document.
    case 'attachScan': {
      return {
        ...state,
        documents: updateDoc(state, action.id, (d) => ({
          ...d, scannedCopy: action.scannedCopy,
          history: [...d.history, entry(d.scannedCopy ? 'Scanned copy replaced' : 'Scanned copy added')],
        })),
      };
    }

    case 'confirmReceipt':
      return {
        ...state,
        documents: updateDoc(state, action.id, (d) => ({ ...d, status: 'received', remarks: 'Receipt confirmed by the requestor.', history: [...d.history, entry('Receipt confirmed')] })),
      };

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