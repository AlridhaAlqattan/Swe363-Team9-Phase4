import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/auth.js';

export default function RequireReporter({ children }) {
  const { user } = useAuth();

  if (!user || user.role !== 'Reporter') {
    return <Navigate to="/reporter/login" replace />;
  }

  return children;
}