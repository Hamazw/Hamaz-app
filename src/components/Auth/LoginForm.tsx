import { useNavigate } from 'react-router-dom';
import { FormEvent, useState } from 'react';
import { signInWithCredentials, verifyEmail } from '../../lib/auth';

export function LoginForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVerifyEmail = async () => {
    if (!email) {
      setNote({ type: 'error', message: 'Please enter an email address first.' });
      return;
    }

    try {
      const result = await verifyEmail(email);
      setNote({ type: 'success', message: result.message });
    } catch (error) {
      setNote({
        type: 'error',
        message: error instanceof Error ? error.message : 'Unable to verify this email.',
      });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      await signInWithCredentials({ email, password, username });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setNote({
        type: 'error',
        message: error instanceof Error ? error.message : 'Unable to sign in right now.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="login-card" aria-label="Accommodation app login form">
      <div className="brand-mark-large" aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 11.5 12 4l9 7.5V18a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2v-6.5Zm2 1.3V17h3v-5h8v5h3v-4.2l-7-5.8-7 5.8Z" />
        </svg>
      </div>

      <header className="header-block">
        <div className="eyebrow">Secure access</div>
        <h1>Welcome back</h1>
        <p>Verify your email, then log in to manage your next stay.</p>
      </header>

      <form className="login-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Email address</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            aria-label="Email address"
          />
        </label>

        <label className="field">
          <span>Username</span>
          <input
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="your_username"
            aria-label="Username"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            aria-label="Password"
          />
        </label>

        <div className="inline-actions">
          <button type="button" className="secondary-button" onClick={handleVerifyEmail}>
            Verify email
          </button>
          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </form>

      {note ? <div className={`status-panel ${note.type}`}>{note.message}</div> : null}

      <div className="footer-actions">
        <button type="button" className="secondary-button ghost-button">
          Continue with Google
        </button>
        <a href="#" className="text-link">
          Need help?
        </a>
      </div>

      <div className="meta-bar">
        <span>Protected by Firebase</span>
        <span className="badge">
          <span className="badge-dot" />
          Verified
        </span>
      </div>
    </section>
  );
}
