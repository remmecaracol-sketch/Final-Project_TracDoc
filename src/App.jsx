import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Layout from './components/Layout';
import ProtectedRoute from './auth/ProtectedRoute';
import { homeFor } from './auth/permissions';
import { SignIn, ForgotPassword, ResetPassword } from './pages/auth/Auth';
import { RequesterDashboard, MyDocuments, SubmitDocument } from './pages/Requester';
import { ReviewQueue, StaffRegister, ReleaseManagement, AuditTrail, RecordsArchive, ImportRecords, StaffAddDocument } from './pages/Offices';
import { DepartmentDocuments } from './pages/Department';
import { DocumentDetail, Track, Notifications, NotFound } from './pages/Shared';

// /app on its own sends each user to the dashboard for their role.
function GoHome() {
  const { user } = useApp();
  return <Navigate to={homeFor(user)} replace />;
}

// Each group below is guarded by one permission (see auth/permissions.js).
// A signed-in user without it is redirected to their own dashboard.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<SignIn />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/app" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<GoHome />} />

        {/* Requestor */}
        <Route element={<ProtectedRoute permission="document.own" />}>
          <Route path="requestor" element={<RequesterDashboard />} />
          <Route path="documents" element={<MyDocuments />} />
        </Route>
        <Route element={<ProtectedRoute permission="document.submit" />}>
          <Route path="submit" element={<SubmitDocument />} />
        </Route>

        {/* Department Chairperson, College Dean, Other Office Staff: each has its own dashboard URL */}
        <Route element={<ProtectedRoute permission="dashboard.chair" />}>
          <Route path="chairperson" element={<ReviewQueue />} />
        </Route>
        <Route element={<ProtectedRoute permission="department.monitor" />}>
          <Route path="department" element={<DepartmentDocuments />} />
        </Route>
        <Route element={<ProtectedRoute permission="dashboard.dean" />}>
          <Route path="dean" element={<ReviewQueue />} />
        </Route>
        <Route element={<ProtectedRoute permission="dashboard.office" />}>
          <Route path="office" element={<ReviewQueue />} />
        </Route>

        {/* CBIT Staff */}
        <Route element={<ProtectedRoute permission="dashboard.staff" />}>
          <Route path="cbit-staff" element={<StaffRegister />} />
        </Route>
        <Route element={<ProtectedRoute permission="records.add" />}>
          <Route path="add" element={<StaffAddDocument />} />
        </Route>
        <Route element={<ProtectedRoute permission="records.release" />}>
          <Route path="release" element={<ReleaseManagement />} />
        </Route>
        <Route element={<ProtectedRoute permission="records.import" />}>
          <Route path="import" element={<ImportRecords />} />
        </Route>
        <Route element={<ProtectedRoute permission="records.archive" />}>
          <Route path="archive" element={<RecordsArchive />} />
        </Route>
        <Route element={<ProtectedRoute permission="audit.view" />}>
          <Route path="audit" element={<AuditTrail />} />
        </Route>

        {/* Everyone signed in. DocumentDetail limits what each role can see and do. */}
        <Route path="documents/:id" element={<DocumentDetail />} />
        <Route element={<ProtectedRoute permission="document.track" />}>
          <Route path="track" element={<Track />} />
        </Route>
        <Route element={<ProtectedRoute permission="notifications.view" />}>
          <Route path="notifications" element={<Notifications />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
