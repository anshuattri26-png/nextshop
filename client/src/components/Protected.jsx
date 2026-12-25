import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Spinner from './Spinner.jsx';

// Only logged-in users can see the wrapped page.
export default function Protected({ children }) {
  const { user, ready } = useApp();
  const loc = useLocation();
  if (!ready) return <Spinner />;
  return user ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace />;
}
