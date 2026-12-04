import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui/Feedback';

export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <Spinner fullscreen />;
  if (!user)   return <Navigate to="/login" replace />;

  return <Outlet />;
}
