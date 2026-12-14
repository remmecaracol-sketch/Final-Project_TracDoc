// TracDoc mock data. Edit this file so every user, office, document type and
// status matches your group's SRS. No backend: the app keeps changes in the
// browser (localStorage) and "Reset demo data" restores this file.

export const DEMO_PASSWORD = 'demo1234';

export const OFFICES = {
  requester: 'Requestor',
  chair: 'Department Chairperson',
  dean: 'College Dean',
  staff: 'CBIT Staff',
  finance: 'Finance Office',
  ovcf: 'OVCF',
  chancellor: 'Chancellor',
};

export const USERS = [
  { id: 'u1', name: 'Alex Reyes', email: 'alex.reyes@cbit.edu', role: 'requester', title: 'Student / Faculty', department: 'Information Technology' },
  { id: 'u2', name: 'Lara Mendoza', email: 'lara.mendoza@cbit.edu', role: 'requester', title: 'Student / Faculty', department: 'Information Technology' },
  { id: 'u3', name: 'Jehanie May A. Macasawang', email: 'jehanie.macasawang@msunaawan.edu.ph', role: 'chair', title: 'DIT Department Chairperson' },
  { id: 'u4', name: 'Estherlina Jr. D. Pontioso', email: 'estherlina.pontioso@msunaawan.edu.ph', role: 'chair', title: 'DABM Department Chairperson' },
  { id: 'u5', name: 'Loreluz L. Estolloso', email: 'loreluz.estolloso@msunaawan.edu.ph', role: 'chancellor', title: 'DHM Department Chairperson' },
  { id: 'u6', name: 'Lilybeth P. Coronel', email: 'lilybeth.coronel@msunaawan.edu.ph', role: 'dean', title: 'College Dean' },
  { id: 'u7', name: 'Kaira Grace Bagares', email: 'kaira.bagares@msunaawan.edu.ph', role: 'staff', title: 'CBIT Staff' },
  
];

export const DOCUMENT_TYPES = ['Activity proposal', 'Research request', 'Certificate', 'Endorsement'];
export const DEPARTMENTS = ['Information Technology', 'Business Administration', 'Accountancy', 'Office Administration'];

// Every document passes these offices first. CBIT Staff then picks a template.
export const BASE_ROUTE = ['chair', 'dean', 'staff'];
export const ROUTE_TEMPLATES = {
  funded: { label: 'Funded activity · Full approval', offices: ['finance', 'ovcf', 'chancellor'] },
  routine: { label: 'Routine request · Return to CBIT', offices: [] },
};

export const STATUS = {
  received: { label: 'Received', tone: 'grey' },
  pending: { label: 'Pending', tone: 'gold' },
  under_review: { label: 'Under review', tone: 'blue' },
  to_route: { label: 'Endorsed', tone: 'blue' },
  returned: { label: 'Returned', tone: 'red' },
  ready: { label: 'Ready for release', tone: 'green' },
  released: { label: 'Released', tone: 'green' },
  archived: { label: 'Archived', tone: 'grey' },
};

const h = (at, by, office, action, remarks = '') => ({ at, by, office, action, remarks });

export const DOCUMENTS = [
  {
    id: 'TD-2026-0148', title: 'Student leadership seminar', type: 'Activity proposal',
    department: 'Information Technology', requesterId: 'u1',
    description: 'Request for approval of the CBIT student leadership seminar, including the proposed program and itemized budget.',
    attachments: [{ name: 'seminar-proposal.pdf', size: 1.8 }],
    submittedAt: '2026-11-18T08:30:00', updatedAt: '2026-11-18T08:30:00',
    route: [...BASE_ROUTE], step: 0, status: 'pending', remarks: 'Submission received. Your request will be reviewed in the order it was received.',
    history: [h('2026-11-18T08:30:00', 'Alex Reyes', 'Requestor', 'Submitted')],
  },
  {
    id: 'TD-2026-0139', title: 'Research activity request', type: 'Research request',
    department: 'Information Technology', requesterId: 'u1',
    description: 'Field data gathering for the capstone research on campus document workflows.',
    attachments: [{ name: 'research-request.pdf', size: 1.2 }],
    submittedAt: '2026-11-16T10:00:00', updatedAt: '2026-11-17T14:20:00',
    route: [...BASE_ROUTE], step: 0, status: 'returned',
    remarks: "Attach the itemized budget with the adviser's endorsement. Keep the proposed activity schedule in the revised request.",
    history: [
      h('2026-11-16T10:00:00', 'Alex Reyes', 'Requestor', 'Submitted'),
      h('2026-11-17T14:20:00', 'Jehanie May A. Macasawang', 'DIT Department Chairperson', 'Returned for revision', "Attach the itemized budget with the adviser's endorsement."),
    ],
  },
  {
    id: 'TD-2026-0127', title: 'Faculty service certification', type: 'Certificate',
    department: 'Information Technology', requesterId: 'u1',
    description: 'Certification of teaching service for academic year 2025–2026.',
    attachments: [{ name: 'service-record.docx', size: 0.4 }],
    submittedAt: '2026-11-12T09:15:00', updatedAt: '2026-11-15T11:00:00',
    route: [...BASE_ROUTE], step: 2, status: 'ready', template: 'routine',
    remarks: 'Approved. Ready for collection at the CBIT Office.',
    history: [
      h('2026-11-12T09:15:00', 'Alex Reyes', 'Requestor', 'Submitted'),
      h('2026-11-13T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Approved & forwarded'),
      h('2026-11-14T13:30:00', 'Dr. Ramon Villanueva', 'College Dean', 'Approved & forwarded'),
      h('2026-11-15T11:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Routine route'),
    ],
  },
  {
    id: 'TD-2026-0142', title: 'Industry partner endorsement', type: 'Endorsement',
    department: 'Business Administration', requesterId: 'u2',
    description: 'Endorsement letter for the OJT partnership with a Davao-based firm.',
    attachments: [{ name: 'endorsement-letter.pdf', size: 0.9 }],
    submittedAt: '2026-11-17T13:00:00', updatedAt: '2026-11-18T09:00:00',
    route: [...BASE_ROUTE], step: 1, status: 'under_review', remarks: 'Endorsed by the Chairperson.',
    history: [
      h('2026-11-17T13:00:00', 'Lara Mendoza', 'Requestor', 'Submitted'),
      h('2026-11-18T09:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Approved & forwarded', 'Endorsed.'),
    ],
  },
  {
    id: 'TD-2026-0135', title: 'IT Week hackathon budget', type: 'Activity proposal',
    department: 'Information Technology', requesterId: 'u2',
    description: 'Budget request for prizes and venue of the IT Week hackathon.',
    attachments: [{ name: 'hackathon-budget.pdf', size: 2.4 }],
    submittedAt: '2026-11-10T08:00:00', updatedAt: '2026-11-16T15:00:00',
    route: [...BASE_ROUTE, 'finance', 'ovcf', 'chancellor'], step: 4, status: 'under_review', template: 'funded',
    remarks: 'Budget verified by Finance.',
    history: [
      h('2026-11-10T08:00:00', 'Lara Mendoza', 'Requestor', 'Submitted'),
      h('2026-11-11T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Approved & forwarded'),
      h('2026-11-12T10:00:00', 'Dr. Ramon Villanueva', 'College Dean', 'Approved & forwarded'),
      h('2026-11-13T09:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Funded activity route'),
      h('2026-11-16T15:00:00', 'Andrea Lopez', 'Finance Office', 'Approved & forwarded', 'Budget verified.'),
    ],
  },
  {
    id: 'TD-2026-0119', title: 'Seminar attendance certificate', type: 'Certificate',
    department: 'Accountancy', requesterId: 'u2',
    description: 'Certificate of attendance for the regional accounting seminar.',
    attachments: [{ name: 'attendance.pdf', size: 0.3 }],
    submittedAt: '2026-11-03T08:00:00', updatedAt: '2026-11-07T16:00:00',
    route: [...BASE_ROUTE], step: 2, status: 'released', template: 'routine',
    remarks: 'Released as a digital copy.',
    history: [
      h('2026-11-03T08:00:00', 'Lara Mendoza', 'Requestor', 'Submitted'),
      h('2026-11-04T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Approved & forwarded'),
      h('2026-11-05T10:00:00', 'Dr. Ramon Villanueva', 'College Dean', 'Approved & forwarded'),
      h('2026-11-06T10:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Routine route'),
      h('2026-11-07T16:00:00', 'Maria Santos', 'CBIT Staff', 'Released', 'Digital copy sent.'),
    ],
  },
];

export const NOTIFICATIONS = [
  { id: 'n1', userId: 'u1', at: '2026-11-17T14:20:00', docId: 'TD-2026-0139', text: 'Research activity request was returned for revision.', read: false },
  { id: 'n2', userId: 'u1', at: '2026-11-15T11:00:00', docId: 'TD-2026-0127', text: 'Faculty service certification is ready for release.', read: false },
  { id: 'n3', userId: 'u1', at: '2026-11-18T08:30:00', docId: 'TD-2026-0148', text: 'Student leadership seminar was submitted. Document code TD-2026-0148.', read: false },
  { id: 'n4', userId: 'u3', at: '2026-11-18T08:30:00', docId: 'TD-2026-0148', text: 'New request awaiting your review: Student leadership seminar.', read: false },
];