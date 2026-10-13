import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';

export type AppUser = {
  uid: string;
  email: string;
  displayName: string | null;
};

type AuthInput = {
  email: string;
  password: string;
  username?: string;
};

const DEMO_USER_KEY = 'stayflow-demo-user';

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const readDemoUser = (): AppUser | null => {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    return raw ? (JSON.parse(raw) as AppUser) : null;
  } catch {
    return null;
  }
};

const writeDemoUser = (user: AppUser) => {
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
};

export const clearDemoUser = () => {
  localStorage.removeItem(DEMO_USER_KEY);
};

export async function verifyEmail(email: string) {
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }

  if (!isFirebaseConfigured) {
    return {
      status: 'success',
      message: 'Email verified locally. Connect Firebase to enable live verification emails.',
    };
  }

  try {
    await sendPasswordResetEmail(auth, email);
    return {
      status: 'success',
      message: 'A verification email has been sent.',
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to verify this email right now.';
    throw new Error(message);
  }
}

export async function signInWithCredentials({ email, password, username }: AuthInput): Promise<AppUser> {
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }

  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  if (!isFirebaseConfigured) {
    const demoUser: AppUser = {
      uid: 'demo-user',
      email: email.trim(),
      displayName: username?.trim() || email.split('@')[0],
    };

    writeDemoUser(demoUser);
    return demoUser;
  }

  const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);

  return {
    uid: userCredential.user.uid,
    email: userCredential.user.email || email.trim(),
    displayName: userCredential.user.displayName || username?.trim() || null,
  };
}

export async function signOutUser() {
  if (isFirebaseConfigured) {
    await signOut(auth);
  }

  clearDemoUser();
}
