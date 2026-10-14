import { useState, type CSSProperties, type FormEvent } from 'react';

type LoginFormProps = {
	onLogin?: (email: string, password: string) => void;
	onGoogleLogin?: () => void;
};

export default function LoginForm({ onLogin, onGoogleLogin }: LoginFormProps) {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		onLogin?.(email, password);
	}

	return (
		<main style={styles.page}>
			<section style={styles.card} aria-labelledby="login-heading">
				<div style={styles.brandMark} aria-hidden="true">H</div>
				<p style={styles.eyebrow}>WELCOME TO HAMAZ</p>
				<h1 id="login-heading" style={styles.title}>Please login to HamaZ</h1>
				<p style={styles.subtitle}>Sign in to continue to your account.</p>

				<button type="button" onClick={onGoogleLogin} style={styles.googleButton}>
					<span style={styles.googleG} aria-hidden="true">G</span>
					Continue with Google
				</button>

				<div style={styles.divider}>
					<span style={styles.dividerLine} />
					<span style={styles.dividerText}>or continue with email</span>
					<span style={styles.dividerLine} />
				</div>

				<form onSubmit={handleSubmit} style={styles.form}>
					<label htmlFor="login-email" style={styles.label}>Email address</label>
					<input
						id="login-email"
						name="email"
						type="email"
						autoComplete="email"
						placeholder="you@example.com"
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						required
						style={styles.input}
					/>

					<div style={styles.passwordHeading}>
						<label htmlFor="login-password" style={styles.label}>Password</label>
						<a href="#forgot-password" style={styles.link}>Forgot password?</a>
					</div>
					<input
						id="login-password"
						name="password"
						type="password"
						autoComplete="current-password"
						placeholder="Enter your password"
						value={password}
						onChange={(event) => setPassword(event.target.value)}
						required
						style={styles.input}
					/>

					<button type="submit" style={styles.loginButton}>Log in</button>
				</form>

				<p style={styles.signupText}>
					Don’t have an account? <a href="#sign-up" style={styles.link}>Sign up</a>
				</p>
			</section>
		</main>
	);
}

const styles: Record<string, CSSProperties> = {
	page: {
		minHeight: '100vh',
		display: 'grid',
		placeItems: 'center',
		padding: '32px 18px',
		boxSizing: 'border-box',
		background: '#f4f6fb',
		color: '#111827',
		fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
	},
	card: {
		width: '100%',
		maxWidth: 420,
		padding: '40px 36px 32px',
		boxSizing: 'border-box',
		background: '#ffffff',
		border: '1px solid #e5e7eb',
		borderRadius: 18,
		boxShadow: '0 18px 55px rgba(17, 24, 39, 0.09)',
	},
	brandMark: {
		width: 42,
		height: 42,
		display: 'grid',
		placeItems: 'center',
		marginBottom: 24,
		borderRadius: 12,
		background: '#4169e1',
		color: '#ffffff',
		fontSize: 23,
		fontWeight: 800,
	},
	eyebrow: { margin: '0 0 8px', color: '#4169e1', fontSize: 11, fontWeight: 800, letterSpacing: '0.13em' },
	title: { margin: 0, color: '#111827', fontSize: 27, lineHeight: 1.25, letterSpacing: '-0.04em' },
	subtitle: { margin: '9px 0 26px', color: '#6b7280', fontSize: 14, lineHeight: 1.5 },
	googleButton: {
		width: '100%',
		height: 48,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 11,
		border: '1px solid #d1d5db',
		borderRadius: 9,
		background: '#ffffff',
		color: '#111827',
		fontSize: 14,
		fontWeight: 650,
		cursor: 'pointer',
	},
	googleG: { color: '#4285f4', fontSize: 18, fontWeight: 800 },
	divider: { display: 'flex', alignItems: 'center', gap: 12, margin: '23px 0', color: '#9ca3af' },
	dividerLine: { height: 1, flex: 1, background: '#e5e7eb' },
	dividerText: { fontSize: 12, whiteSpace: 'nowrap' },
	form: { display: 'flex', flexDirection: 'column', gap: 9 },
	label: { color: '#1f2937', fontSize: 13, fontWeight: 650 },
	input: {
		width: '100%',
		height: 46,
		boxSizing: 'border-box',
		marginBottom: 10,
		padding: '0 13px',
		border: '1px solid #d1d5db',
		borderRadius: 8,
		outlineColor: '#4169e1',
		background: '#ffffff',
		color: '#111827',
		fontSize: 14,
	},
	passwordHeading: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 3 },
	link: { color: '#4169e1', fontSize: 12, fontWeight: 650, textDecoration: 'none' },
	loginButton: {
		height: 48,
		marginTop: 5,
		border: 0,
		borderRadius: 9,
		background: '#4169e1',
		color: '#ffffff',
		fontSize: 14,
		fontWeight: 700,
		cursor: 'pointer',
	},
	signupText: { margin: '24px 0 0', color: '#6b7280', textAlign: 'center', fontSize: 13 },
};
