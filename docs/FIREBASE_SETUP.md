# Firebase setup: Orakzai Star Properties

Project ID: `orakzai-star-properties` · Plan: **Spark (no billing)**

This guide lists every manual step in the Firebase Console. Nothing here enables billing.

---

## 1. Run the security-rules tests on your Mac (needed now)

The rules tests use the Firebase emulators. They need **Java 21 or newer** (firebase-tools 15).

```bash
java -version            # must say 21 or higher
# if not:  brew install openjdk@21   (then follow brew's "sudo ln -sfn …" hint)

cd ~/Desktop/KorvenzaTech_Projects/osp
git checkout feature/firebase
npm install              # installs the Firebase SDK, emulators and test tools for your Mac
npm run test:rules       # starts the emulators, runs every rules test, stops them
```

The first run downloads the emulators (about 100 MB). Expected result: all tests pass. Paste me the output if any fail.

## 2. Firebase Console steps (needed before Phase 3 can be checked against the live project)

### 2a. Register the web app and send me the config
1. Open <https://console.firebase.google.com/project/orakzai-star-properties/settings/general>.
2. Under **Your apps**, if there is no web app (`</>` icon), click **Add app → Web**, name it `osp-web`, and **leave "Firebase Hosting" unticked**. Click **Register app**.
3. Copy the `firebaseConfig` values (apiKey, authDomain, projectId, messagingSenderId, appId). These are public identifiers, not secrets, so you can paste them in chat.

### 2b. Authentication
1. **Build → Authentication → Get started** (if not already started).
2. **Sign-in method** tab:
   - Enable **Email/Password**. Leave "Email link (passwordless)" off.
   - Enable **Anonymous**. Visitors are signed in anonymously only to submit forms; they get no other access.
3. **Users** tab → **Add user** → enter the admin email and a strong password (12+ characters). Copy the new user's **User UID**.
4. **Settings → Authorized domains**: `localhost` should already be listed. Add the production domain later.

The admin rights themselves (the `admin` custom claim) are set in Phase 3 with a one-time script on your Mac. That needs a service-account key, and I will explain exactly why before asking you to create one.

### 2c. Cloud Firestore
1. **Build → Firestore Database → Create database**.
2. Edition **Standard**, database ID `(default)`.
3. Location: choose once; it cannot be changed. Suggested: `me-central1` (Doha) or `europe-west1` (Belgium) for UAE users.
4. Choose **Start in production mode**. Never choose test mode.

Do **not** paste rules in the console yet. The rules in `firestore.rules` are deployed only with your approval (`firebase deploy --only firestore:rules`).

### 2d. Do NOT set up yet
- **Storage**: requires the Blaze plan (not approved). The app does not use it.
- **Cloud Functions**: not needed.
- **App Check**: set up in Phase 7 (reCAPTCHA v3, no cost).

---

## How security is enforced

| Who | Can read | Can write |
|---|---|---|
| Anyone | Published properties (all statuses except Draft), categories, locations, active agents, `config/public` | Nothing |
| Website visitor (anonymous sign-in) | Same as anyone | One inquiry per 60 s, strictly validated |
| Signed-in user **without** the admin claim | Same as anyone | Nothing (signing up gains nothing) |
| Admin (`admin: true` custom claim) | Everything | Properties, taxonomy, agents, site config, inquiry status and notes, activity log |

All of this is enforced in `firestore.rules`, and `tests/rules/` checks it, including every unauthorized-access case.
