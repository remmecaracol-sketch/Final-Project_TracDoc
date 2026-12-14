import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Layout from './components/Layout';
import { SignIn, ForgotPassword, ResetPassword } from './pages/auth/Auth';
import { RequesterDashboard, MyDocuments, SubmitDocument } from './pages/Requester';
import { ReviewQueue, StaffRegister, ReleaseManagement, AuditTrail, RecordsArchive, ImportRecords, StaffAddDocument } from './pages/Offices';
import { DocumentDetail, Track, Notifications, NotFound } from './pages/Shared';

// The overview page depends on who is signed in.
function Overview() {
  const { user } = useApp();
  if (user.role === 'requester') return <RequesterDashboard />;
  if (user.role === 'staff') return <StaffRegister />;
  return <ReviewQueue />;
}

// Blocks pages that a role should not open (e.g. a Dean opening /app/submit).
function Only({ role, children }) {
  const { user } = useApp();
  return user.role === role ? children : <Navigate to="/app" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<SignIn />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/app" element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="documents" element={<Only role="requester"><MyDocuments /></Only>} />
        <Route path="submit" element={<Only role="requester"><SubmitDocument /></Only>} />
        <Route path="documents/:id" element={<DocumentDetail />} />
        <Route path="track" element={<Track />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="release" element={<Only role="staff"><ReleaseManagement /></Only>} />
        <Route path="add" element={<Only role="staff"><StaffAddDocument /></Only>} />
        <Route path="import" element={<Only role="staff"><ImportRecords /></Only>} />
        <Route path="archive" element={<Only role="staff"><RecordsArchive /></Only>} />
        <Route path="audit" element={<Only role="staff"><AuditTrail /></Only>} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}