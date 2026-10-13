import { Navigate } from 'react-router-dom';
import { LoginForm } from '../components/Auth/LoginForm';
import { useAuth } from '../hooks/useAuth';
import { Shell } from '../components/Layout/Shell';

export function LoginPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Shell>
        <main className="centered-panel">
          <div className="loading-banner">Checking your session...</div>
        </main>
      </Shell>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Shell>
      <main className="login-shell">
        <LoginForm />
      </main>
    </Shell>
  );
}
