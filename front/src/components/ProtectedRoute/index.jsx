import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated, isAdmin } from '../../services/auth/authService';

export function ProtectedRoute({ children }) {
  const location = useLocation();
  
  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function AdminRoute({ children }) {
  const location = useLocation();
  
  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Se NÃO for admin, redireciona para atletas
  if (!isAdmin()) {
    return <Navigate to="/atletica/atletas" replace />;
  }

  // Se for admin, renderiza o componente filho
  return children;
}

export function AtleticaRoute({ children }) {
  const location = useLocation();
  
  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Se for admin, redireciona para dashboard
  if (isAdmin()) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // Se não for admin (é atlética), renderiza o componente filho
  return children;
}