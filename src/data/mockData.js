// TracDoc mock data. Edit this file so every user, office, document type and
// status matches your group's SRS. No backend: the app keeps changes in the
// browser (localStorage) and "Reset demo data" restores this file.

// Shared password for the seeded accounts that are not listed as demo accounts (see auth/mockCredentials.js).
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
  { id: 'u1', name: 'Alex Reyes', email: 'alex.reyes@cbit.edu', role: 'requester', title: 'Student / Faculty', department: "Department of Information Technology" },
  { id: 'u2', name: 'Lara Mendoza', email: 'lara.mendoza@cbit.edu', role: 'requester', title: 'Student / Faculty', department: "Department of Information Technology" },
  { id: 'u3', name: 'Jehanie May A. Macasawang', email: 'jehanie.macasawang@msunaawan.edu.ph', role: 'chair', title: 'DIT Department Chairperson', department: "Department of Information Technology" },
  { id: 'u4', name: 'Estherlina Jr. D. Pontioso', email: 'estherlina.pontioso@msunaawan.edu.ph', role: 'chair', title: 'DABM Department Chairperson', department: "Department of Accountancy and Business Management" },
  { id: 'u5', name: 'Loreluz L. Estolloso', email: 'loreluz.estolloso@msunaawan.edu.ph', role: 'chancellor', title: 'DHM Department Chairperson' },
  { id: 'u6', name: 'Lilybeth P. Coronel', email: 'lilybeth.coronel@msunaawan.edu.ph', role: 'dean', title: 'College Dean' },
  { id: 'u7', name: 'Kaira Grace Bagares', email: 'kaira.bagares@msunaawan.edu.ph', role: 'staff', title: 'CBIT Staff' },
];

export const DOCUMENT_TYPES = ['Detailed Activity Design', 'Communication Letter', 'Request Form', 'Certification', 'Memorandum', 'Activity Accomplishment Report', 'Attendance Sheet', 'Activity Evaluation Form'];
export const DEPARTMENTS = ["Department of Accountancy and Business Management","Department of Hospitality Management","Department of Information Technology"];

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


// Sample scanned, signed copies (small PDFs) so the Records archive has something to show.
const SCAN_TD_2026_0119 = 'data:application/pdf;base64,JVBERi0xLjQKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUgo+PgplbmRvYmoKMiAwIG9iago8PAovQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjEgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YyIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNCAwIG9iago8PAovQ29udGVudHMgOCAwIFIgL01lZGlhQm94IFsgMCAwIDYxMiA3OTIgXSAvUGFyZW50IDcgMCBSIC9SZXNvdXJjZXMgPDwKL0ZvbnQgMSAwIFIgL1Byb2NTZXQgWyAvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJIF0KPj4gL1JvdGF0ZSAwIC9UcmFucyA8PAoKPj4gCiAgL1R5cGUgL1BhZ2UKPj4KZW5kb2JqCjUgMCBvYmoKPDwKL1BhZ2VNb2RlIC9Vc2VOb25lIC9QYWdlcyA3IDAgUiAvVHlwZSAvQ2F0YWxvZwo+PgplbmRvYmoKNiAwIG9iago8PAovQXV0aG9yIChhbm9ueW1vdXMpIC9DcmVhdGlvbkRhdGUgKEQ6MjAyNjEyMTMxNjQ2MjYrMDAnMDAnKSAvQ3JlYXRvciAoYW5vbnltb3VzKSAvS2V5d29yZHMgKCkgL01vZERhdGUgKEQ6MjAyNjEyMTMxNjQ2MjYrMDAnMDAnKSAvUHJvZHVjZXIgKFJlcG9ydExhYiBQREYgTGlicmFyeSAtIFwob3BlbnNvdXJjZVwpKSAKICAvU3ViamVjdCAodW5zcGVjaWZpZWQpIC9UaXRsZSAodW50aXRsZWQpIC9UcmFwcGVkIC9GYWxzZQo+PgplbmRvYmoKNyAwIG9iago8PAovQ291bnQgMSAvS2lkcyBbIDQgMCBSIF0gL1R5cGUgL1BhZ2VzCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9GaWx0ZXIgWyAvQVNDSUk4NURlY29kZSAvRmxhdGVEZWNvZGUgXSAvTGVuZ3RoIDEyNjUKPj4Kc3RyZWFtCkdhdCUiZ01aJTAmOk4vM2JbWWlvRUNsJjtWL01DXSdGIzFnQ1RDWVJrUi9XYVtMLTxRUCszWmxvYzkvbVUsWz5JWjJwMFtMaEchUWM0JWdGaWc2KGosUjppOWlRRWVUYFphMT8nMT4qNSNQNlJrOygrT1IhKFo8QyooTz89ZTslZiUnUD1WMjkqLXFMKVJjN1k2NmpWcypzYDZBbVJcTkJgSiglN2gwQGtuUi45KUhoS2NwOj1bc2YoLXIocjJpS3NHXEVdLiZxXjs7cSZgLGtdaFxiSidpWFZeTGwwU3MzdVJKXTNOSVkuPlpMZC0pI0wtN0VIKFFhYyVNYGBTdDleYWcmPklaXUVCcWFpMjwzXyFDWXE8Il0yLy0yWVhIUycwQicmSCtpOGRkUFg1PXBlLFdxYkNrZjFZJUVmYm1BPVUrMllecilIWEI+ZCMtY14wM1oyZGFPXmdWamwlNHEvJlg0OzRDI0tScDQuTjQkc1s2PDBcSTdNZCJELFQ3OyQyPGQibjwyNHJDKXJXdTAhXVYyKlMrcixtNS4tTnNiMmVyVVU0Syxxa2hqREgoKDk9NjhqJS9Uamg9QSpNcDtWISZKNW04IjBwOzNPMUs1T0MsQ2JnaUQqQVttU1YwdUxEaWYwWV44LlMjPzxYYCpvZ0NGJjxlQGdPJSJddXEpanNyTiZpNz9YX0o6YTlTO2psM2ZtcUtXOkw3IjYxP0QzPkI8NWk+W0A+bD45QT43WCReIyM7akImP3JQN1tNNmF1RWUkNFsiQ2pXVSZKYzA5IXFac0AnOS0uaTZrZmtZRDk0KT4hSyIoYGNTTV1MPFVXNXEhUEljPUg0ZW9BPnVDWTg4all1YGVGQk8uOj9hJkc6Zk5HMWNGRTJaVWslNlFgbC5jaEc2bExySyhIbTJWdEsnZUFJSTVfZSdANW0zJGMzRSlRbDZzISo6Qi1XYyhQWGhiLmcjPDkoQ0klaW5dMU9aLEQvPjFqJnFWXjU9cDxrbVQhRjJGQitbSFJwYDI1UGVnRDwiIUpObi4yXXRBVlJKO285ZGhdTSEyRXM6VVZaIyNiUWZmbDBVXjspNFwyZTM7UkFqLUkiPCZpZm5uJCtKQWJTdCtWdHMuP0w6JDs3XiUhczpwPzUtbklZTV5Bc2stL3FYSWs3cGVXak4oOylmMkFtMTBuTXAjRVoqYSNzdEJdXGV1MDowX10+YjVUaW5xJlQ6JC5kOUdyR2NrYy5zbmhwPEwjJTlYLmgnLzspMCNOP0RhMlwlLXBCIlwpVGpoXUdGLUYvIT51cCxTQlltTTkoUSJXPjJCcWZybC5UNCduTlxiMWhabCJjS1NsPy8hVk5NbmpWLVtuNiEhXlslSyRHbkRBYEcjPD5UQz5nZTRZbCFySydaXDJrYGUrbkVWamg0VyUjRHQlY29oKzw+aDInLVxcSjJhSm4mRTRjSVQyOC0mQDJnTSpYJUVtX0ojcmYhbEojaHM/SDJEViFRdDchYkddWlpmYFo3TllsTj5ZYyE2OCdHPWVLJEVjSFBQJz1zNSQsdSQuUVJzUiJVVkgwPyxnNyNqbStMKVpBKUdeNTkxcltEKi9cQ08tbipTZyozakBdaFZPKEAvaiFFX19fNTZuX1I2R3IvZD02PTF0K1hFTVg7XCtNZ1AxamFbSW5ycloraVZCI34+ZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgOQowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwNjEgMDAwMDAgbiAKMDAwMDAwMDEwMiAwMDAwMCBuIAowMDAwMDAwMjA5IDAwMDAwIG4gCjAwMDAwMDAzMjEgMDAwMDAgbiAKMDAwMDAwMDUxNCAwMDAwMCBuIAowMDAwMDAwNTgyIDAwMDAwIG4gCjAwMDAwMDA4NDMgMDAwMDAgbiAKMDAwMDAwMDkwMiAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9JRCAKWzwwNGY5ZjMzNjVmNDkzNmIyNjU3YmQ2ZmZiMWNiMTZiOD48MDRmOWYzMzY1ZjQ5MzZiMjY1N2JkNmZmYjFjYjE2Yjg+XQolIFJlcG9ydExhYiBnZW5lcmF0ZWQgUERGIGRvY3VtZW50IC0tIGRpZ2VzdCAob3BlbnNvdXJjZSkKCi9JbmZvIDYgMCBSCi9Sb290IDUgMCBSCi9TaXplIDkKPj4Kc3RhcnR4cmVmCjIyNTgKJSVFT0YK';
const SCAN_TD_2026_0112 = 'data:application/pdf;base64,JVBERi0xLjQKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUgo+PgplbmRvYmoKMiAwIG9iago8PAovQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjEgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YyIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNCAwIG9iago8PAovQ29udGVudHMgOCAwIFIgL01lZGlhQm94IFsgMCAwIDYxMiA3OTIgXSAvUGFyZW50IDcgMCBSIC9SZXNvdXJjZXMgPDwKL0ZvbnQgMSAwIFIgL1Byb2NTZXQgWyAvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJIF0KPj4gL1JvdGF0ZSAwIC9UcmFucyA8PAoKPj4gCiAgL1R5cGUgL1BhZ2UKPj4KZW5kb2JqCjUgMCBvYmoKPDwKL1BhZ2VNb2RlIC9Vc2VOb25lIC9QYWdlcyA3IDAgUiAvVHlwZSAvQ2F0YWxvZwo+PgplbmRvYmoKNiAwIG9iago8PAovQXV0aG9yIChhbm9ueW1vdXMpIC9DcmVhdGlvbkRhdGUgKEQ6MjAyNjEyMTMxNjQ2MjYrMDAnMDAnKSAvQ3JlYXRvciAoYW5vbnltb3VzKSAvS2V5d29yZHMgKCkgL01vZERhdGUgKEQ6MjAyNjEyMTMxNjQ2MjYrMDAnMDAnKSAvUHJvZHVjZXIgKFJlcG9ydExhYiBQREYgTGlicmFyeSAtIFwob3BlbnNvdXJjZVwpKSAKICAvU3ViamVjdCAodW5zcGVjaWZpZWQpIC9UaXRsZSAodW50aXRsZWQpIC9UcmFwcGVkIC9GYWxzZQo+PgplbmRvYmoKNyAwIG9iago8PAovQ291bnQgMSAvS2lkcyBbIDQgMCBSIF0gL1R5cGUgL1BhZ2VzCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9GaWx0ZXIgWyAvQVNDSUk4NURlY29kZSAvRmxhdGVEZWNvZGUgXSAvTGVuZ3RoIDEzMjQKPj4Kc3RyZWFtCkdhdCUiZ01aJTAmOk4vM2JbXDdlQmg9MzNWL003WSdGKGpfQzI2YF5rUi9XYVtMLTxRUCs2QF5sVDpvPDZ1aFJwalQkVkpQJVcoMVxXQEwycl9gOVhqOGA3OUkoPys+KThtSmVndS9oJV5hdXBhMF00U0ZKMFQmJEw4MmU7aV4ndVskP09rOyw8ZF9aJDkiTS1MUDE+OCpdUHReUW4sc2wjcC8vUl08VC8lO0lkT2M9RCVbNzpITDxxNjg4T10lX21GX2hiS3MkQkU+Lm5NSilHR0coKVlbWTMsNz0mQi9ULTc9Umg6Xkkub0BgMUsoIV9rJV8zMVdbWEAsPlpINTtkMEZlIy1KR1k+LF0iOj1mYyU8Q3MiNW85ai87RFgoNTpyPWgvciUoY2dkNm5rWTApIWhONCIxdW1QVCohQFgkUUdNaypuTmA6SmVGPztebzdWJkc3P190RllQbCs8MCgnTFVraVVNbDZ1bjlWaVomU09kbiRnPldSU1hbS2ZXMyswJj1FN1ZBOEh1RWFSQlFxa1xUS29DMWVYbk1nZzk3cmlzUG9rLkdUTEtrUScsaXI1LjBkXk1eLVNIbjxlN09BWjJQSEErJkVHJlssLD5FUFdQMEhSaDM/SCcmajhSR1c/OD9EY2AvJFpfL0NQUjxJN2srPilpJWwzZicsZU5SaUFZVWlmVihOI2JQXktVakhYUC1vbkxDclhNbSM/YDxIcTRLM0ZpRmdNJ1x0RVJkRD9rZCQyWFYlaUF1dXQ8O2NlSixHak0rXUhgVGlXcyVLKmxxQmR1dWxRPjEvJGZrL3NcaWhsMyJkPyE0JS1nZTxJPjUrIlpHU15UW1VwbllnSyQpXSNBKT5aTyhqZlhbXjRvVz5BWFRiR2hAMjlaciksRjttIyQ7WWhsRCIzPklLW1xBTGBDKCU5UWhlcFo2PUEuOSZBKCJmMCQ7dFllWjFvOGJ0RD02KT0wL29AVzswbGtVNHVqRyNOKHFWKXFPWmpTXSZ0ZyFjMz9FYmxtVT5McXJCPj9mNj51ZFcjVjE5V2ZTcDYlUjhrSipaPmBFKC9MWkxvVmZFMVpHUXQ4PEU2ZF8lPlBSSU0yODltcS02YTgiSzBjRGcoJGw7MlpYLzNjL2lVSid1ZUBQO0BkSUdSJWJRWyNwQCgoOTVvUmVvbCtoNzBeJXNibVM5azYiYGM/U2xfWCEtZEVBJSIjZSNzWD88LWA2UUhBLVoqcCJnJyRzOUUzSWo3XlIqMnNcZV1qL2Qial5MTStRVjJZOD5oNydaXHVmNT81PVI4I0hiImVnOitnVW5QTyM5TjtAK2pWMiEpQCtyTGxtaFVtRlpeSmxPJFNScktWaWtEYCQmW2ooJy9lS1QiSihRIXBMODpuMm1sMWApbCwoN0wlUlNUO2daXSo/RVgzYDNsWEMncEdmNk5rSFFLKipOKTFyYSIkMSxxIUtyPG5ULzdEPWNnKGhmTkdpTTQkXF5hRDA5REZOP110alI6I2haTl1EPDtmWV5eNiRoKTghPFUlK0M3JW4mLT1mNEY9O0cmJ2lmWiVkclxGWlluP3QldUtwQCc1TTZvNS85QCwyVkc2UDBMYytHSFIkYVBCJGs/T0lAaSVQJkpxJGxALCkmQmJWaiU5bCpAaDVTa2lyI1IoazFCRkNAOU0/U0FTUjJLWSZiIyg7Y1hVOzZjIVBsIytnUWY1UVhRTUVeIz0xTC5IUjtWPjEsbmtaVl8tNXNeSi05IVMiJ0Q+PDFCfj5lbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCA5CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDA2MSAwMDAwMCBuIAowMDAwMDAwMTAyIDAwMDAwIG4gCjAwMDAwMDAyMDkgMDAwMDAgbiAKMDAwMDAwMDMyMSAwMDAwMCBuIAowMDAwMDAwNTE0IDAwMDAwIG4gCjAwMDAwMDA1ODIgMDAwMDAgbiAKMDAwMDAwMDg0MyAwMDAwMCBuIAowMDAwMDAwOTAyIDAwMDAwIG4gCnRyYWlsZXIKPDwKL0lEIApbPDU5ZTk5NGE2MmUwNGYzY2ZkZTM3NmUxYzZiZjgyNDQ5Pjw1OWU5OTRhNjJlMDRmM2NmZGUzNzZlMWM2YmY4MjQ0OT5dCiUgUmVwb3J0TGFiIGdlbmVyYXRlZCBQREYgZG9jdW1lbnQgLS0gZGlnZXN0IChvcGVuc291cmNlKQoKL0luZm8gNiAwIFIKL1Jvb3QgNSAwIFIKL1NpemUgOQo+PgpzdGFydHhyZWYKMjMxNwolJUVPRgo=';
const SCAN_TD_2026_0105 = 'data:application/pdf;base64,JVBERi0xLjQKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUgo+PgplbmRvYmoKMiAwIG9iago8PAovQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjEgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YyIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNCAwIG9iago8PAovQ29udGVudHMgOCAwIFIgL01lZGlhQm94IFsgMCAwIDYxMiA3OTIgXSAvUGFyZW50IDcgMCBSIC9SZXNvdXJjZXMgPDwKL0ZvbnQgMSAwIFIgL1Byb2NTZXQgWyAvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJIF0KPj4gL1JvdGF0ZSAwIC9UcmFucyA8PAoKPj4gCiAgL1R5cGUgL1BhZ2UKPj4KZW5kb2JqCjUgMCBvYmoKPDwKL1BhZ2VNb2RlIC9Vc2VOb25lIC9QYWdlcyA3IDAgUiAvVHlwZSAvQ2F0YWxvZwo+PgplbmRvYmoKNiAwIG9iago8PAovQXV0aG9yIChhbm9ueW1vdXMpIC9DcmVhdGlvbkRhdGUgKEQ6MjAyNjEyMTMxNjQ2MjYrMDAnMDAnKSAvQ3JlYXRvciAoYW5vbnltb3VzKSAvS2V5d29yZHMgKCkgL01vZERhdGUgKEQ6MjAyNjEyMTMxNjQ2MjYrMDAnMDAnKSAvUHJvZHVjZXIgKFJlcG9ydExhYiBQREYgTGlicmFyeSAtIFwob3BlbnNvdXJjZVwpKSAKICAvU3ViamVjdCAodW5zcGVjaWZpZWQpIC9UaXRsZSAodW50aXRsZWQpIC9UcmFwcGVkIC9GYWxzZQo+PgplbmRvYmoKNyAwIG9iago8PAovQ291bnQgMSAvS2lkcyBbIDQgMCBSIF0gL1R5cGUgL1BhZ2VzCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9GaWx0ZXIgWyAvQVNDSUk4NURlY29kZSAvRmxhdGVEZWNvZGUgXSAvTGVuZ3RoIDEyNjIKPj4Kc3RyZWFtCkdhdCUiPyN1SnAnUmYuR2dyRjhFOydkQ1VaIzxEKEY/SiM1Pyg6NixjS3BJQEFYYS9QKE4/XDU/Zi1jbEtLKy1hUy9FUnJGRUhydV1nbE5zblcyQDlPb250Lm5FR1ouaXQtLVojcExNayFqZ04mOygrT1IhKmVfVyoqWmJRZTsmKTEnUiRkQztaW3BlMi9HSDtLTFYxcDRxSkthZ2xqdWNNQSZHTVxRc2FnQHMvJDpuODhGLTVPNkFuI2ZTNzIzVy9Tbl42aFkyUD9WLy5QQls6XS9gdHInYkxKYFMjOjsvVi1CbDFsTVtwQyFKRzxXMEBHK1M7STBMUWwyb3NTdGJPZWhmZnRjLjM4ZGVwKVRTYlZOTWlCMCw8TXVeRT09Ol90QTdrXXU9UUVfJ2JLZ1lDJmZzalw+Zk9mO0VmYm4sPzNbSS5ecihtSEI+ZCMrY14tcGpEbWtWZjJ0TGdEcUReYVluOCpYRyohV15TKHFRZnQ5cSYkN0w6SzBSJTk4QlJWVCY3N2VIa3A+KFZrI1BmWVkrLnAxWUpkZTBLZlMoSCFJTVhvQjZFPSJMIj8uLlBnS1BsIShFPDFdMzMvS3VyWigxTzdtKmN0RE9FXHJVb0A/VG1UQCZZNWoyM3BTVW1gLztxPEVWN3FOOUFQUl1VUEgublc/WnI4WiNMYUA+dFJLU2wjYDVTKC1ScVFZNy9MNmFLOSE8NkUwNCtGMVQ9W21SXGJQb2A3SllQSCJTZ0khcGRZbyMobTFLPlY6NDAiSDVlOVwkLUh0WUBCL21mYScrPiRvIyYpXScqUTBfMkFiJWQ6Mm5gck0rVy9SNkVuSnJZcEJSLk5YPlxNcltiPikmVlZmZFIzcFNpVmdDTVFbW15HIWhwXj4oa1RQJUs/YkZuOTBWKmxuTl1UTGs5TXBGJjxGSDUsT1pEcj1KaTghdU85cyVDTEAocSdgViZ0ITdBOmlLXF1yZFByOEE1T2JYR1MyPWxPMy5PLEc6RzM9XHVcVHErckRkYUtAIzNwKz0lJTUiXzBPRjNcSWJkS0U+V2gwSCpEOClVKChZSS4vPGpFc2tMSiM3OSoxYEs6Rm4wNXM8Z1pKbXFSK0U6RXVhTWdUTz0qKzshZEFyWnEnUHNhaGJkNmJQUURybDpuJ3JpPi82TUU0IklqLWA7Q3NNSlxUbEtEYFBZXy9PN21VPl1UcFwzPi5NOlJOKkx1LUVfMWJOPmc6SyFZLTRqISdzKEEzUm9jM1lWRyVjJFFnJjYrX2w/YixickNnZ21tUmtgJ2hRSkksU0JZbU01Vi5cZFQzMStdWUBGQVQ2Uj1CLXVdJEckUG0uY10hVXIhLDZJYTpoQm9kI3I2QHVVby0ta0sxZlxsSUNaKkpIVGMqREonWlwya2BXSG9xVnNAbFIlI0R0JWQoXTtpPmg2VUNeOydgUUs1RzVURFFLSV87XDAyK00rK2p0bVU0Ql5iXS1pLHIzQV04XG1AVGIsZ3U5WFM9VDghQD0kdD5qKkhrcjRfIkUhI01TT2ZDcEtMKD9nITxbRkBAUSNcMClyXFsqLzVjXSVsMCNlU0JGInFVNlVuZ1ckI15xOD47LjdUM2k3N14hRyknXjRHMmZnIT9nKjpIZ2tiNGg7ZUs5XFQiKUkmN3FRL0tVZmVpR19sJyZgWmhWZmYtXX4+ZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgOQowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwNjEgMDAwMDAgbiAKMDAwMDAwMDEwMiAwMDAwMCBuIAowMDAwMDAwMjA5IDAwMDAwIG4gCjAwMDAwMDAzMjEgMDAwMDAgbiAKMDAwMDAwMDUxNCAwMDAwMCBuIAowMDAwMDAwNTgyIDAwMDAwIG4gCjAwMDAwMDA4NDMgMDAwMDAgbiAKMDAwMDAwMDkwMiAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9JRCAKWzxjODJjOTQ2OTJkMDliNDdhNGJhMjkzMGM2Y2U1ZWZmNz48YzgyYzk0NjkyZDA5YjQ3YTRiYTI5MzBjNmNlNWVmZjc+XQolIFJlcG9ydExhYiBnZW5lcmF0ZWQgUERGIGRvY3VtZW50IC0tIGRpZ2VzdCAob3BlbnNvdXJjZSkKCi9JbmZvIDYgMCBSCi9Sb290IDUgMCBSCi9TaXplIDkKPj4Kc3RhcnR4cmVmCjIyNTUKJSVFT0YK';

export const DOCUMENTS = [
  {
    id: 'MSUN-CBIT-DAD-001-2026-REV00', title: 'Student leadership seminar', type: 'Detailed Activity Design',
    department: "Department of Information Technology", requesterId: 'u1',
    description: 'Request for approval of the CBIT student leadership seminar, including the proposed program and itemized budget.',
    attachments: [{ name: 'seminar-proposal.pdf', size: 1.8 }],
    submittedAt: '2026-11-18T08:30:00', updatedAt: '2026-11-18T08:30:00',
    route: [...BASE_ROUTE], step: 0, status: 'pending', remarks: 'Submission received. Your request will be reviewed in the order it was received.',
    history: [h('2026-11-18T08:30:00', 'Alex Reyes', 'Requestor', 'Submitted')],
  },
  {
    id: 'MSUN-CBIT-RF-002-2026-REV00', title: 'Research activity request', type: 'Request Form',
    department: "Department of Information Technology", requesterId: 'u1',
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
    id: 'MSUN-CBIT-CERT-003-2026-REV00', title: 'Faculty service certification', type: 'Certification',
    department: "Department of Information Technology", requesterId: 'u1',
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
    department: "Department of Accountancy and Business Management", requesterId: 'u2',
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
    department: "Department of Information Technology", requesterId: 'u2',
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
    department: "Department of Accountancy and Business Management", requesterId: 'u2',
    description: 'Certificate of attendance for the regional accounting seminar.',
    attachments: [{ name: 'attendance.pdf', size: 0.3 }],
    submittedAt: '2026-11-03T08:00:00', updatedAt: '2026-11-07T16:00:00',
    route: [...BASE_ROUTE], step: 2, status: 'released', template: 'routine',
    remarks: 'Released as a digital copy.',
    releasedAt: '2026-11-07T16:00:00', scannedCopy: { name: 'MSUN-CBIT-CERT-006-2026-REV00_scanned.pdf', size: 0.1, dataUrl: SCAN_TD_2026_0119 },
    history: [
      h('2026-11-03T08:00:00', 'Lara Mendoza', 'Requestor', 'Submitted'),
      h('2026-11-04T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Endorsed & forwarded'),
      h('2026-11-05T10:00:00', 'Dr. Ramon Villanueva', 'College Dean', 'Endorsed & forwarded'),
      h('2026-11-06T10:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Routine route'),
      h('2026-11-07T16:00:00', 'Maria Santos', 'CBIT Staff', 'Released', 'Digital copy sent.'),
    ],
  },
  {
    id: 'MSUN-CBIT-DAD-007-2026-REV00', title: 'Entrepreneurship fair proposal', type: 'Detailed Activity Design',
    department: "Department of Accountancy and Business Management", requesterId: 'u1',
    description: 'Request for approval of the CBIT entrepreneurship fair, including the program of activities and the itemized budget.',
    attachments: [{ name: 'entrepreneurship-fair.pdf', size: 1.1 }],
    submittedAt: '2026-10-12T09:00:00', updatedAt: '2026-10-29T15:30:00',
    route: [...BASE_ROUTE, 'finance', 'ovcf', 'chancellor'], step: 5, status: 'released', template: 'funded',
    remarks: 'Released as a digital copy.',
    releasedAt: '2026-10-29T15:30:00', scannedCopy: { name: 'MSUN-CBIT-DAD-007-2026-REV00_scanned.pdf', size: 0.1, dataUrl: SCAN_TD_2026_0112 },
    history: [
      h('2026-10-12T09:00:00', 'Alex Reyes', 'Requestor', 'Submitted'),
      h('2026-10-14T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Endorsed & forwarded'),
      h('2026-10-16T10:00:00', 'Dr. Ramon Villanueva', 'College Dean', 'Endorsed & forwarded'),
      h('2026-10-19T09:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Funded activity route'),
      h('2026-10-29T15:30:00', 'Maria Santos', 'CBIT Staff', 'Released · Digital copy + collection at CBIT Office', 'Signed copy scanned and saved.'),
    ],
  },
  {
    id: 'MSUN-CBIT-CERT-008-2026-REV00', title: 'Certificate of good standing', type: 'Certification',
    department: "Department of Information Technology", requesterId: 'u1',
    description: 'Certification that the requestor is in good standing for scholarship renewal.',
    attachments: [{ name: 'good-standing-request.pdf', size: 0.2 }],
    submittedAt: '2026-10-05T08:15:00', updatedAt: '2026-10-14T11:00:00',
    route: [...BASE_ROUTE], step: 2, status: 'received', template: 'routine',
    remarks: 'Receipt confirmed by the requestor.',
    releasedAt: '2026-10-14T11:00:00', scannedCopy: { name: 'MSUN-CBIT-CERT-008-2026-REV00_scanned.pdf', size: 0.1, dataUrl: SCAN_TD_2026_0105 },
    history: [
      h('2026-10-05T08:15:00', 'Alex Reyes', 'Requestor', 'Submitted'),
      h('2026-10-07T10:00:00', 'Dr. Elena Cruz', 'Department Chairperson', 'Endorsed & forwarded'),
      h('2026-10-09T10:00:00', 'Dr. Ramon Villanueva', 'College Dean', 'Endorsed & forwarded'),
      h('2026-10-12T10:00:00', 'Maria Santos', 'CBIT Staff', 'Verified · Routine route'),
      h('2026-10-14T11:00:00', 'Maria Santos', 'CBIT Staff', 'Released · Digital copy only', 'Signed copy scanned and saved.'),
      h('2026-10-15T09:00:00', 'Alex Reyes', 'Requestor', 'Receipt confirmed'),
    ],
  },
];

export const NOTIFICATIONS = [
  { id: 'n1', userId: 'u1', at: '2026-11-17T14:20:00', docId: 'MSUN-CBIT-RF-002-2026-REV00', text: 'Research activity request was returned for revision.', read: false },
  { id: 'n2', userId: 'u1', at: '2026-11-15T11:00:00', docId: 'MSUN-CBIT-CERT-003-2026-REV00', text: 'Faculty service certification is ready for release.', read: false },
  { id: 'n3', userId: 'u1', at: '2026-11-18T08:30:00', docId: 'MSUN-CBIT-DAD-001-2026-REV00', text: 'Student leadership seminar was submitted. Document code MSUN-CBIT-DAD-001-2026-REV00.', read: false },
  { id: 'n4', userId: 'u3', at: '2026-11-18T08:30:00', docId: 'MSUN-CBIT-DAD-001-2026-REV00', text: 'New request awaiting your review: Student leadership seminar.', read: false },
];