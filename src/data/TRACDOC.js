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
  { id: 'u4', name: 'Lilibeth P. Coronel', email: 'lilibeth.coronel@msunaawan.edu.ph', role: 'dean', title: 'College Dean' },
  { id: 'u5', name: 'Kaira Grace Bagares', email: 'kaira.bagares@msunaawan.edu.ph', role: 'staff', title: 'CBIT Staff' },
  { id: 'u6', name: '', email: 'andrea.lopez@cbit.edu', role: 'finance', title: 'Finance Office' },
  { id: 'u7', name: 'Dr. Carmen Dela Rosa', email: 'carmen.delarosa@cbit.edu', role: 'ovcf', title: 'OVCF' },
  { id: 'u8', name: 'Dr. Antonio Bautista', email: 'antonio.bautista@cbit.edu', role: 'chancellor', title: 'Chancellor' },
];

export const DOCUMENT_TYPES = ['Detailed Activity Design', 'Communication Letter', 'Request Form', 'Certification', 'Memorandum', 'Activity Accomplishment Report', 'Attendance Sheet', 'Activity Evaluation Form'];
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
};

const h = (at, by, office, action, remarks = '') => ({ at, by, office, action, remarks });

export const DOCUMENTS = [
  {
    id: 'MSUN-CBIT-DAD-001-2026-REV00', title: 'Student leadership seminar', type: 'Detailed Activity Design',
    department: 'Information Technology', requesterId: 'u1',
    description: 'Request for approval of the CBIT student leadership seminar, including the proposed program and itemized budget.',
    attachments: [{ name: 'seminar-proposal.pdf', size: 1.8 }],
    submittedAt: '2026-11-18T08:30:00', updatedAt: '2026-11-18T08:30:00',
    route: [...BASE_ROUTE], step: 0, status: 'pending', remarks: 'Submission received. Your request will be reviewed in the order it was received.',
    history: [h('2026-11-18T08:30:00', 'Alex Reyes', 'Requestor', 'Submitted')],
  },
  {
    id: 'MSUN-CBIT-RF-002-2026-REV00', title: 'Research activity request', type: 'Request Form',
    department: 'Information Technology', requesterId: 'u1',
    description: 'Field data gathering for the capstone research on campus document workflows.',
    attachments: [{ name: 'research-request.pdf', size: 1.2 }],
    submittedAt: '2026-11-16T10:00:00', updatedAt: '2026-11-17T14:20:00',
    route: [...BASE_ROUTE], step: 0, status: 'returned',
    remarks: "Attach the itemized budget with the adviser's endorsement. Keep the proposed activity schedule in the revised request.",
    history: [
      h('2026-11-16T10:00:00', 'Alex Reyes', 'Requestor', 'Submitted'),
      h('2026-11-17T14:20:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Returned for revision', "Attach the itemized budget with the adviser's endorsement."),
    ],
  },
  {
    id: 'MSUN-CBIT-CERT-003-2026-REV00', title: 'Faculty service certification', type: 'Certification',
    department: 'Information Technology', requesterId: 'u1',
    description: 'Certification of teaching service for academic year 2025–2026.',
    attachments: [{ name: 'service-record.docx', size: 0.4 }],
    submittedAt: '2026-11-12T09:15:00', updatedAt: '2026-11-15T11:00:00',
    route: [...BASE_ROUTE], step: 2, status: 'ready', template: 'routine',
    remarks: 'Endorsed. Ready for collection at the CBIT Office.',
    history: [
      h('2026-11-12T09:15:00', 'Alex Reyes', 'Requestor', 'Submitted'),
      h('2026-11-13T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Endorsed & forwarded'),
      h('2026-11-14T13:30:00', 'Dr. Ramon Villanueva', 'College Dean', 'Endorsed & forwarded'),
      h('2026-11-15T11:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Routine route'),
    ],
  },
  {
    id: 'MSUN-CBIT-COMM-004-2026-REV00', title: 'Industry partner endorsement', type: 'Communication Letter',
    department: 'Business Administration', requesterId: 'u2',
    description: 'Endorsement letter for the OJT partnership with a Davao-based firm.',
    attachments: [{ name: 'endorsement-letter.pdf', size: 0.9 }],
    submittedAt: '2026-11-17T13:00:00', updatedAt: '2026-11-18T09:00:00',
    route: [...BASE_ROUTE], step: 1, status: 'under_review', remarks: 'Endorsed by the Chairperson.',
    history: [
      h('2026-11-17T13:00:00', 'Lara Mendoza', 'Requestor', 'Submitted'),
      h('2026-11-18T09:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Endorsed & forwarded', 'Endorsed.'),
    ],
  },
  {
    id: 'MSUN-CBIT-DAD-005-2026-REV00', title: 'IT Week hackathon budget', type: 'Detailed Activity Design',
    department: 'Information Technology', requesterId: 'u2',
    description: 'Budget request for prizes and venue of the IT Week hackathon.',
    attachments: [{ name: 'hackathon-budget.pdf', size: 2.4 }],
    submittedAt: '2026-11-10T08:00:00', updatedAt: '2026-11-16T15:00:00',
    route: [...BASE_ROUTE, 'finance', 'ovcf', 'chancellor'], step: 4, status: 'under_review', template: 'funded',
    remarks: 'Budget verified by Finance.',
    history: [
      h('2026-11-10T08:00:00', 'Lara Mendoza', 'Requestor', 'Submitted'),
      h('2026-11-11T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Endorsed & forwarded'),
      h('2026-11-12T10:00:00', 'Dr. Ramon Villanueva', 'College Dean', 'Endorsed & forwarded'),
      h('2026-11-13T09:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Funded activity route'),
      h('2026-11-16T15:00:00', 'Andrea Lopez', 'Finance Office', 'Endorsed & forwarded', 'Budget verified.'),
    ],
  },
  {
    id: 'MSUN-CBIT-CERT-006-2026-REV00', title: 'Seminar attendance certificate', type: 'Certification',
    department: 'Accountancy', requesterId: 'u2',
    description: 'Certificate of attendance for the regional accounting seminar.',
    attachments: [{ name: 'attendance.pdf', size: 0.3 }],
    submittedAt: '2026-11-03T08:00:00', updatedAt: '2026-11-07T16:00:00',
    route: [...BASE_ROUTE], step: 2, status: 'released', template: 'routine',
    remarks: 'Released as a digital copy.',
    history: [
      h('2026-11-03T08:00:00', 'Lara Mendoza', 'Requestor', 'Submitted'),
      h('2026-11-04T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Endorsed & forwarded'),
      h('2026-11-05T10:00:00', 'Dr. Ramon Villanueva', 'College Dean', 'Endorsed & forwarded'),
      h('2026-11-06T10:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Routine route'),
      h('2026-11-07T16:00:00', 'Maria Santos', 'CBIT Staff', 'Released', 'Digital copy sent.'),
    ],
  },
];

export const NOTIFICATIONS = [
  { id: 'n1', userId: 'u1', at: '2026-11-17T14:20:00', docId: 'MSUN-CBIT-RF-002-2026-REV00', text: 'Research activity request was returned for revision.', read: false },
  { id: 'n2', userId: 'u1', at: '2026-11-15T11:00:00', docId: 'MSUN-CBIT-CERT-003-2026-REV00', text: 'Faculty service certification is ready for release.', read: false },
  { id: 'n3', userId: 'u1', at: '2026-11-18T08:30:00', docId: 'MSUN-CBIT-DAD-001-2026-REV00', text: 'Student leadership seminar was submitted. Document code MSUN-CBIT-DAD-001-2026-REV00.', read: false },
  { id: 'n4', userId: 'u3', at: '2026-11-18T08:30:00', docId: 'MSUN-CBIT-DAD-001-2026-REV00', text: 'New request awaiting your review: Student leadership seminar.', read: false },
];
