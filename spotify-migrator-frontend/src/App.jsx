import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage.jsx';
import Dashboard from './components/Dashboard.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';
import { useAuth } from './hooks/auth/useAuth.js';

// Wraps routes that require an active Spotify session
function PrivateRoute({ children }) {
  const { data, isLoading } = useAuth();
  if (isLoading) return <LoadingSpinner fullscreen />;
  return data?.authenticated ? children : <Navigate to="/" replace />;
}

export default function App() {
  const { isLoading } = useAuth();
  if (isLoading) return <LoadingSpinner fullscreen />;

  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
