// Single source of truth for roles, dashboards, permissions and navigation.
// Routes, the sidebar and in-page actions all read from here, so a role's access
// is defined once. When the Node/Express/MySQL backend arrives, keep this file for
// UI gating only: the server must enforce the same rules on every API route.

export const ROLE_LABELS = {
  requester: 'Requestor',
  chair: 'Department Chairperson',
  dean: 'College Dean',
  staff: 'CBIT Staff',
  finance: 'Finance Office',
  ovcf: 'OVCF',
  chancellor: 'Chancellor',
};

// Where each role lands after sign-in, and where unauthorized visitors are sent back to.
export const ROLE_HOME = {
  requester: '/app/requestor',
  chair: '/app/chairperson',
  dean: '/app/dean',
  staff: '/app/cbit-staff',
  // Other offices in the routing chain (Finance, OVCF, Chancellor) share one dashboard.
  finance: '/app/office',
  ovcf: '/app/office',
  chancellor: '/app/office',
};

// Wording of the first sidebar entry for each role's dashboard.
export const HOME_LABEL = { requester: 'Overview', staff: 'Document register' };

export const homeFor = (user) => (user ? ROLE_HOME[user.role] ?? '/login' : '/login');

const REVIEWER = ['review.decide', 'document.track', 'notifications.view'];

export const PERMISSIONS = {
  // Submit, attach files, see own documents, follow status, remarks, history, notifications.
  requester: ['document.submit', 'document.own', 'document.track', 'notifications.view'],
  // Review, endorse or return with remarks, and monitor their own department.
  chair: [...REVIEWER, 'dashboard.chair', 'department.monitor'],
  dean: [...REVIEWER, 'dashboard.dean'],
  // View requests, verify and route, release, archive, import, audit trail.
  staff: [
    'dashboard.staff', 'records.release', 'records.archive', 'records.import', 'records.add',
    'document.viewAll', 'document.track', 'audit.view', 'notifications.view',
  ],
  finance: [...REVIEWER, 'dashboard.office'],
  ovcf: [...REVIEWER, 'dashboard.office'],
  chancellor: [...REVIEWER, 'dashboard.office'],
};

export const can = (user, permission) => !!user && (PERMISSIONS[user.role] ?? []).includes(permission);

// A Department Chairperson only works with documents of their own department.
export const inScope = (user, doc) => !(user?.role === 'chair' && user.department && doc.department !== user.department);

// Sidebar entries. An entry shows only when the user holds its permission.
// `home: true` points at the signed-in user's own dashboard.
export const NAV_ITEMS = [
  { label: 'Review queue', home: true, end: true },
  { label: 'My documents', to: '/app/documents', permission: 'document.own' },
  { label: 'Submit document', to: '/app/submit', permission: 'document.submit' },
  { label: 'Department documents', to: '/app/department', permission: 'department.monitor' },
  { label: 'Release management', to: '/app/release', permission: 'records.release' },
  { label: 'Records archive', to: '/app/archive', permission: 'records.archive' },
  { label: 'Import records', to: '/app/import', permission: 'records.import' },
  { label: 'Audit trail', to: '/app/audit', permission: 'audit.view' },
  { label: 'Track document', to: '/app/track', permission: 'document.track' },
];
