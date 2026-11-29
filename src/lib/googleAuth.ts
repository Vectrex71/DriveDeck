/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  signInWithRedirect,
  signInWithCredential,
  getRedirectResult,
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize the Firebase instance securely
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();

// Request ONLY the scopes the user enabled
const GOOGLE_SCOPES_LIST = [
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/tasks',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/userinfo.email'
];

GOOGLE_SCOPES_LIST.forEach(s => provider.addScope(s));

// Do not force "consent" every time to prevent annoying Google security warning emails and repetitive permission approval screens.
provider.setCustomParameters({
  prompt: 'select_account'
});

interface AuthListener {
  onSuccess: (user: User, token: string) => void;
  onFailure: () => void;
}
const listeners = new Set<AuthListener>();

let isSigningIn = false;
let isCheckingRedirect = true;
let cachedAccessToken: string | null = null;
let cachedUser: any = null;

const saveTokenToStorage = (token: string) => {
  try {
    sessionStorage.setItem('drive_access_token', token);
    localStorage.setItem('drive_access_token', token);
    localStorage.setItem('drive_token_timestamp', Date.now().toString());
  } catch (e) {
    console.warn('[Auth] Error writing token to storage:', e);
  }
};

const clearTokenFromStorage = () => {
  try {
    sessionStorage.removeItem('drive_access_token');
    localStorage.removeItem('drive_access_token');
    localStorage.removeItem('drive_token_timestamp');
  } catch (e) {
    console.warn('[Auth] Error clearing token from storage:', e);
  }
};

const saveUserToStorage = (user: any) => {
  try {
    const profile = {
      uid: user.uid || user.id || user.sub,
      email: user.email || null,
      displayName: user.displayName || user.name || null,
      photoURL: user.photoURL || user.picture || null,
    };
    cachedUser = profile;
    localStorage.setItem('drive_user_profile', JSON.stringify(profile));
  } catch (e) {
    console.warn('[Auth] Error saving user profile to storage:', e);
  }
};

const clearUserFromStorage = () => {
  cachedUser = null;
  try {
    localStorage.removeItem('drive_user_profile');
  } catch (e) {}
};

try {
  const sessionToken = sessionStorage.getItem('drive_access_token');
  const localToken = localStorage.getItem('drive_access_token');
  const tokenTimestampStr = localStorage.getItem('drive_token_timestamp');
  const savedUserStr = localStorage.getItem('drive_user_profile');
  
  const tokenToUse = sessionToken || localToken;
  
  if (tokenToUse) {
    let isExpired = false;
    if (tokenTimestampStr) {
      const timestamp = parseInt(tokenTimestampStr, 10);
      if (!isNaN(timestamp)) {
        // Access tokens expire in 1 hour (3600s), invalidate after 50 minutes to be safe
        const ageMs = Date.now() - timestamp;
        if (ageMs > 50 * 60 * 1000) {
          isExpired = true;
        }
      }
    }
    
    if (isExpired) {
      console.log('[Auth] Cached Google access token of age has expired (> 50min). Clearing cache.');
      clearTokenFromStorage();
      clearUserFromStorage();
    } else {
      cachedAccessToken = tokenToUse;
      if (savedUserStr) {
        cachedUser = JSON.parse(savedUserStr);
      }
    }
  }
} catch (e) {
  console.warn('[Auth] Storage is not fully accessible:', e);
}

// Google Identity Services (Direct client-side OAuth 2.0 without intermediary authDomain)
export const signInWithGoogleIdentityServices = (): Promise<{ user: User; accessToken: string }> => {
  return new Promise((resolve, reject) => {
    const google = (typeof window !== 'undefined' ? (window as any).google : null);
    if (!google?.accounts?.oauth2) {
      reject(new Error('GIS_NOT_LOADED'));
      return;
    }

    try {
      const tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: firebaseConfig.oAuthClientId,
        scope: GOOGLE_SCOPES_LIST.join(' '),
        prompt: 'select_account',
        callback: async (tokenResponse: any) => {
          if (tokenResponse.error) {
            console.error('[GIS] Token response error:', tokenResponse);
            reject(tokenResponse);
            return;
          }

          const accessToken = tokenResponse.access_token;
          if (!accessToken) {
            reject(new Error('Kein Access Token von Google erhalten'));
            return;
          }

          try {
            // Fetch verified user profile directly from Google
            const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${accessToken}` },
            });
            const info = await userInfoRes.json();
            const userObj: any = {
              uid: info.sub,
              email: info.email || '',
              displayName: info.name || info.given_name || 'Google Nutzer',
              photoURL: info.picture || '',
            };

            cachedAccessToken = accessToken;
            cachedUser = userObj;
            saveTokenToStorage(accessToken);
            saveUserToStorage(userObj);

            // Attempt to link into Firebase Auth as well
            try {
              const credential = GoogleAuthProvider.credential(null, accessToken);
              await signInWithCredential(auth, credential);
            } catch (fbErr) {
              console.warn('[Auth] Note: Firebase Auth background sync skipped:', fbErr);
            }

            listeners.forEach(l => l.onSuccess(userObj, accessToken));
            resolve({ user: userObj, accessToken });
          } catch (fetchErr) {
            console.error('[GIS] User info fetch error:', fetchErr);
            reject(fetchErr);
          }
        },
        error_callback: (err: any) => {
          console.error('[GIS] Client error:', err);
          reject(err);
        }
      });

      tokenClient.requestAccessToken();
    } catch (clientErr) {
      reject(clientErr);
    }
  });
};

// Initialize auth listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  const listener = {
    onSuccess: onAuthSuccess || (() => {}),
    onFailure: onAuthFailure || (() => {})
  };
  listeners.add(listener);

  // If already cached and valid in memory or localStorage, notify immediately!
  if (cachedAccessToken && cachedUser) {
    listener.onSuccess(cachedUser, cachedAccessToken);
  }

  const unsubscribe = onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      saveUserToStorage(user);
      if (cachedAccessToken) {
        listener.onSuccess(user, cachedAccessToken);
      } else if (!isSigningIn && !isCheckingRedirect) {
        // Only invalidate if no user or token in storage
        if (!cachedUser) {
          cachedAccessToken = null;
          listener.onFailure();
        }
      }
    } else {
      if (!isCheckingRedirect && !cachedAccessToken && !cachedUser) {
        cachedAccessToken = null;
        listener.onFailure();
      }
    }
  });

  return () => {
    unsubscribe();
    listeners.delete(listener);
  };
};

// Initiate Google Sign in (Primary: Google Identity Services direct client, Fallback: Firebase popup)
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;

    // 1. Try Google Identity Services first (most reliable, avoids third-party cookie blocks)
    try {
      const gisResult = await signInWithGoogleIdentityServices();
      return gisResult;
    } catch (gisErr: any) {
      if (gisErr?.message !== 'GIS_NOT_LOADED' && gisErr?.type !== 'popup_closed') {
        console.warn('[Auth] GIS attempt note, checking fallback:', gisErr);
      }
      if (gisErr?.type === 'popup_closed' || gisErr?.error === 'popup_closed_by_user') {
        throw gisErr;
      }
    }

    // 2. Fallback to Firebase Popup
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Fehler beim Abrufen des Google Access Tokens');
    }

    cachedAccessToken = credential.accessToken;
    saveTokenToStorage(cachedAccessToken);
    saveUserToStorage(result.user);

    // Immediately trigger all success listeners with the fresh credentials
    listeners.forEach(listener => {
      listener.onSuccess(result.user, cachedAccessToken!);
    });

    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Google Sign-In Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

// Initiate Google Redirect Sign in (Fallback for browsers that completely block popups)
export const googleSignInRedirect = async (): Promise<void> => {
  try {
    isSigningIn = true;
    await signInWithRedirect(auth, provider);
  } catch (error: any) {
    console.error('Google Redirect Sign-In error:', error);
    isSigningIn = false;
    throw error;
  }
};

// Handle redirect results on page load
export const handleRedirectResult = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    const result = await getRedirectResult(auth);
    if (result) {
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        cachedAccessToken = credential.accessToken;
        saveTokenToStorage(cachedAccessToken);
        saveUserToStorage(result.user);

        // Notify all registered listeners
        listeners.forEach(listener => {
          listener.onSuccess(result.user, cachedAccessToken!);
        });

        return { user: result.user, accessToken: cachedAccessToken };
      }
    }
  } catch (error: any) {
    console.error('getRedirectResult process error:', error);
  } finally {
    isCheckingRedirect = false;
    // If not authenticated and no cached user/token exists, notify failure
    if ((!auth.currentUser && !cachedUser) || !cachedAccessToken) {
      listeners.forEach(listener => {
        listener.onFailure();
      });
    } else if (cachedUser && cachedAccessToken) {
      listeners.forEach(listener => {
        listener.onSuccess(cachedUser, cachedAccessToken!);
      });
    }
  }
  return null;
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  try {
    await auth.signOut();
  } catch (e) {}
  cachedAccessToken = null;
  clearTokenFromStorage();
  clearUserFromStorage();
  
  // Immediately notify all failure listeners to update UI
  listeners.forEach(listener => {
    listener.onFailure();
  });
};
