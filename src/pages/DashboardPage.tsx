import { useNavigate } from 'react-router-dom';
import { Shell } from '../components/Layout/Shell';
import { useAuth } from '../hooks/useAuth';
import { signOutUser } from '../lib/auth';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleLogout = async () => {
    await signOutUser();
    navigate('/', { replace: true });
  };

  return (
    <Shell>
      <main className="dashboard-shell">
        <section className="dashboard-card">
          <div className="hero-header">
            <div>
              <p className="eyebrow muted">Your stay dashboard</p>
              <h1>Welcome{user?.displayName ? `, ${user.displayName}` : ''}</h1>
            </div>
            <button type="button" className="secondary-button" onClick={handleLogout}>
              Log out
            </button>
          </div>

          <div className="stats-grid">
            <article className="stat-card">
              <span className="label">Verified email</span>
              <strong>{user?.email || 'No email found'}</strong>
            </article>
            <article className="stat-card">
              <span className="label">Status</span>
              <strong>Authenticated</strong>
            </article>
            <article className="stat-card">
              <span className="label">Next arrival</span>
              <strong>Fri, 21 Mar</strong>
            </article>
          </div>

          <div className="account-panel">
            <div>
              <p className="eyebrow">Account</p>
              <h2>StayFlow account</h2>
            </div>
            <p>
              Your email has been verified and your secure sign-in is ready for the accommodation check-in experience.
            </p>
          </div>
        </section>
      </main>
    </Shell>
  );
}
