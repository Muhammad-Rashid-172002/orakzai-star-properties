/**
 * The single Firebase entry point for the app.
 *
 * Firebase is initialised once, lazily, the first time `getFirebase()` is called,
 * and reused afterwards (including across Vite hot reloads), so there is never a
 * duplicate initialisation.
 *
 * Configuration comes from VITE_FIREBASE_* environment variables (.env.local).
 * The web config identifies the project and is not a secret: access is enforced by
 * firestore.rules, not by hiding these values. Service-account keys and any other
 * private credentials must NEVER be imported anywhere under src/.
 *
 * Storage is intentionally not initialised: it requires the Blaze plan, which has
 * not been approved. See docs/FIREBASE_SETUP.md.
 */
import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, initializeFirestore, type Firestore } from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

const env = import.meta.env;

/** `vite --mode emulator` (see .env.emulator) talks to the local emulators instead of the live project. */
export const USE_EMULATORS = env.VITE_USE_EMULATORS === 'true';

const options: FirebaseOptions = USE_EMULATORS
  ? { apiKey: 'demo-api-key', projectId: env.VITE_FIREBASE_PROJECT_ID || 'demo-osp', appId: 'demo-app' }
  : {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    };

export const firebaseConfigured = Boolean(options.apiKey && options.projectId && options.appId);

export class FirebaseNotConfiguredError extends Error {
  constructor() {
    super('Firebase is not configured. Copy .env.example to .env.local and fill in the web app config.');
    this.name = 'FirebaseNotConfiguredError';
  }
}

/** Firestore collection names, in one place so rules, code and tests agree. */
export const COL = {
  properties: 'properties',
  categories: 'categories',
  locations: 'locations',
  agents: 'agents',
  inquiries: 'inquiries',
  config: 'config',
  activity: 'activity',
  counters: 'counters',
  rateLimits: 'rateLimits',
  adminProfiles: 'adminProfiles',
} as const;
export const PUBLIC_CONFIG_DOC = 'public';
/** Ids of records created by the demo importer start with this prefix (enforced by firestore.rules). */
export const DEMO_ID_PREFIX = 'demo-';

type Services = { app: FirebaseApp; auth: Auth; db: Firestore };
let services: Services | null = null;

export function getFirebase(): Services {
  if (services) return services;
  if (!firebaseConfigured) throw new FirebaseNotConfiguredError();

  const existing = getApps().length > 0;
  const app = existing ? getApp() : initializeApp(options);

  // App Check (reCAPTCHA v3, no cost): attests that requests come from this website.
  // Enabled only when a site key is configured; enforcement is switched on in the console.
  if (!existing && !USE_EMULATORS && env.VITE_APPCHECK_SITE_KEY) {
    if (env.DEV && env.VITE_APPCHECK_DEBUG_TOKEN) {
      (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: string }).FIREBASE_APPCHECK_DEBUG_TOKEN = env.VITE_APPCHECK_DEBUG_TOKEN;
    }
    initializeAppCheck(app, { provider: new ReCaptchaV3Provider(env.VITE_APPCHECK_SITE_KEY), isTokenAutoRefreshEnabled: true });
  }

  const auth = getAuth(app);
  const db = existing ? getFirestore(app) : initializeFirestore(app, { ignoreUndefinedProperties: true });

  if (USE_EMULATORS && !existing) {
    const host = env.VITE_EMULATOR_HOST || '127.0.0.1';
    connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, host, 8080);
  }

  services = { app, auth, db };
  return services;
}
