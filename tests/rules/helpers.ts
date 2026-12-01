import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';

export const PROJECT_ID = 'demo-osp';

/** Starts a test environment against the running emulators (firebase emulators:exec sets the hosts). */
export async function setupEnv(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync(resolve(__dirname, '../../firestore.rules'), 'utf8') },
    storage: { rules: readFileSync(resolve(__dirname, '../../storage.rules'), 'utf8') },
  });
}

/** Contexts for every kind of caller the rules distinguish. */
export const as = (env: RulesTestEnvironment) => ({
  /** Not signed in at all. */
  guest: () => env.unauthenticatedContext(),
  /** Signed in anonymously (how website visitors submit forms). */
  visitor: (uid = 'visitor-1') => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }),
  /** A signed-in email user who is NOT an admin (e.g. someone who registered themselves). */
  user: (uid = 'user-1') => env.authenticatedContext(uid, { email: 'someone@example.com' }),
  /** Claim present but not the boolean true. Must be rejected. */
  fakeAdmin: (uid = 'fake-1') => env.authenticatedContext(uid, { admin: 'true' }),
  /** A real administrator: admin custom claim set by the Admin SDK. */
  admin: (uid = 'admin-1') => env.authenticatedContext(uid, { admin: true, email: 'admin@orakzaistar.ae' }),
});
