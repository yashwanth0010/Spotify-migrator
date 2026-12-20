import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import LoginPage from './components/LoginPage.jsx';
import Dashboard from './components/Dashboard.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';
import useAuthStore from './store/useAuthStore.js';

// Wraps routes that require an active Spotify session
function PrivateRoute({ children }) {
  const { authenticated, loading } = useAuthStore();
  if (loading) return <LoadingSpinner fullscreen />;
  return authenticated ? children : <Navigate to="/" replace />;
}

export default function App() {
  const { checkAuth, loading } = useAuthStore();

  // Check session status once on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (loading) return <LoadingSpinner fullscreen />;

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
