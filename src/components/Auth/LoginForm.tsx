import { useNavigate } from 'react-router-dom';
import { FormEvent, useState } from 'react';
import { signInWithCredentials, verifyEmail } from '../../lib/auth';

export function LoginForm() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [note, setNote] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVerifyEmail = async () => {
    if (!identifier.trim()) {
      setNote({ type: 'error', message: 'Please enter an email address first.' });
      return;
    }

    try {
      const result = await verifyEmail(identifier.trim());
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
    setNote(null);

    const normalizedIdentifier = identifier.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedIdentifier)) {
      setNote({
        type: 'error',
        message: 'Username sign-in is not set up yet. Use your account email, or add a username-to-email account lookup.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await signInWithCredentials({ email: normalizedIdentifier, password });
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
    <section className="login-card" aria-labelledby="login-heading">
      <div className="brand-mark-large" aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 11.5 12 4l9 7.5V18a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2v-6.5Zm2 1.3V17h3v-5h8v5h3v-4.2l-7-5.8-7 5.8Z" />
        </svg>
      </div>

      <header className="header-block">
        <div className="eyebrow">HAMAZ_HOMES</div>
        <h1 id="login-heading">Welcome home</h1>
        <p>Sign in to manage your stays and account.</p>
      </header>

      <form className="login-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Email address or username</span>
          <input
            type="text"
            name="identifier"
            autoComplete="username"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="you@example.com or username"
            aria-label="Email address or username"
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
            minLength={6}
          />
        </label>

        <p className="login-identifier-note">
          Email sign-in is available. Username sign-in needs an account lookup and is not set up yet.
        </p>

        <div className="login-utility-row">
          <button
            type="button"
            className="text-link password-toggle"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? 'Hide password' : 'Show password'}
          </button>
        </div>

        <div className="inline-actions">
          <button type="button" className="secondary-button" onClick={handleVerifyEmail} disabled={isSubmitting}>
            Verify email
          </button>
          <button type="submit" className="primary-button" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </div>
      </form>

      {note ? (
        <div className={`status-panel ${note.type}`} role={note.type === 'error' ? 'alert' : 'status'}>
          {note.message}
        </div>
      ) : null}

      <div className="footer-actions">
        <span className="login-security-note">Secure sign-in powered by Firebase</span>
      </div>
    </section>
  );
}
