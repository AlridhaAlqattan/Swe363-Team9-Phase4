import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth.js';

export default function RequireTechnician({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user || user.role !== 'Technician') {
    return <Navigate to="/technician/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
