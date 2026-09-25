import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// Google Workspace Scopes
export const WORKSPACE_SCOPES = [
  // Gmail Scopes
  'https://mail.google.com/',
  'https://www.googleapis.com/auth/gmail.addons.current.action.compose',
  'https://www.googleapis.com/auth/gmail.addons.current.message.action',
  'https://www.googleapis.com/auth/gmail.addons.current.message.metadata',
  'https://www.googleapis.com/auth/gmail.addons.current.message.readonly',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.insert',
  'https://www.googleapis.com/auth/gmail.labels',
  'https://www.googleapis.com/auth/gmail.metadata',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.settings.basic',
  'https://www.googleapis.com/auth/gmail.settings.sharing',
  // Calendar Scopes
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.settings.readonly',
];

// Standard Google Auth Provider for clean login without restricted CASA scopes
export const basicGoogleProvider = new GoogleAuthProvider();
basicGoogleProvider.addScope('profile');
basicGoogleProvider.addScope('email');
basicGoogleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Dedicated Google Workspace Provider for Calendar & Gmail integration
export const workspaceProvider = new GoogleAuthProvider();
WORKSPACE_SCOPES.forEach((scope) => {
  workspaceProvider.addScope(scope);
});
workspaceProvider.setCustomParameters({
  prompt: 'select_account consent',
  access_type: 'offline',
});

// Flag to track ongoing sign in flow
let isSigningIn = false;
// In-memory access token cache (NEVER stored in localStorage or sessionStorage per security guidelines)
let cachedAccessToken: string | null = null;
let cachedGoogleUser: User | null = null;

const authSubscribers = new Set<(user: User | null, token: string | null) => void>();

export const notifyAuthSubscribers = () => {
  authSubscribers.forEach((cb) => cb(cachedGoogleUser, cachedAccessToken));
};

export const subscribeToGoogleAuth = (
  callback: (user: User | null, token: string | null) => void
) => {
  authSubscribers.add(callback);
  callback(cachedGoogleUser, cachedAccessToken);
  return () => {
    authSubscribers.delete(callback);
  };
};

// Initialize auth state listener. Call this on app load.
export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    cachedGoogleUser = user;
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Token not cached in this fresh session; prompt needed for Google API actions
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
    notifyAuthSubscribers();
  });
};

/**
 * Standard Google Sign-In for User Authentication.
 * Requests only standard profile & email scopes.
 * Bypasses restricted CASA scope blocks and works smoothly in browser.
 */
export const signInWithGoogle = async (): Promise<{
  user: User;
  idToken?: string;
} | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, basicGoogleProvider);
    cachedGoogleUser = result.user;
    notifyAuthSubscribers();
    return { user: result.user };
  } catch (error: any) {
    console.warn('Standard Google popup error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

// Must be called from a button click or user interaction for Workspace APIs
export const signInWithGoogleWorkspace = async (): Promise<{
  user: User;
  accessToken: string;
} | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, workspaceProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve Google Workspace access token from authentication.');
    }

    cachedAccessToken = credential.accessToken;
    cachedGoogleUser = result.user;
    notifyAuthSubscribers();
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Google Workspace authentication error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getGoogleAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const getCurrentGoogleUser = (): User | null => {
  return cachedGoogleUser || auth.currentUser;
};

export const googleSignOut = async (): Promise<void> => {
  await signOut(auth);
  cachedAccessToken = null;
  cachedGoogleUser = null;
  notifyAuthSubscribers();
};
