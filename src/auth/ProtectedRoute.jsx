import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { can, homeFor } from './permissions';

// Layout route. Signed-out visitors go to /login; signed-in users who lack `permission`
// are sent back to their own dashboard. Wrap a group of <Route>s to protect them all.
export default function ProtectedRoute({ permission, children }) {
  const { user } = useApp();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (permission && !can(user, permission)) return <Navigate to={homeFor(user)} replace />;
  return children ?? <Outlet />;
}
