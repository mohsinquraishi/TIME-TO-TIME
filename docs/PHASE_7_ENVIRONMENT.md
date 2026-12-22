# Phase 7 — Firebase environment and emulator setup

## Local emulator testing

Requirements: Node.js 24.12.0 (repository `.nvmrc`), Java JDK 25 or newer, and the committed npm lockfile.

1. Copy `.env.emulator.example` to `.env.local`.
2. Run `npm ci`.
3. Run `npm run test:emulated`.

The script starts only Firebase Authentication and Cloud Firestore emulators using project ID `demo-time-to-time`, runs the explicitly configured emulator suite, and shuts them down. The test guard requires a `demo-*` project ID plus both emulator host variables before any Firebase Admin module is imported. The Admin initializer rejects demo project IDs without both emulator hosts and rejects mixed emulator/production configuration.

For interactive local development, start the emulators separately with `firebase emulators:start --project demo-time-to-time --only auth,firestore`, then run `npm run dev`. Keep `.env.local` pointed at the demo project and local hosts.

Do not run emulator tests against the real Firebase project. Never put service-account keys, passwords, private keys or real admin email addresses in the example files.

## Production environment boundary

`.env.example` contains placeholders only. Before production login can be enabled, the owner must approve the project/environment and supply Firebase Web configuration; the deployment runtime must use Application Default Credentials with least-privilege IAM. Configure the Email/Password provider, disable end-user self-service account creation/deletion, enable email enumeration protection, and provision exactly two owner-approved identities. These live settings are not applied by repository CI.

`APP_ORIGIN` must be a bare origin (no path or trailing slash) and HTTPS in production. `FIREBASE_SESSION_MAX_AGE_SECONDS` is restricted to 300–43200. Do not deploy a `demo-*` project ID or emulator host values.

## CI

The security emulator job uses the committed exact lockfile, Firebase CLI 15.39.0 and JDK 25. It runs only Auth/Firestore emulators with a demo project and has read-only repository permissions. The Firestore emulator currently requires JDK 25 or newer; see the official Firebase Emulator Suite installation guide and CLI release notes.

Official references:
- https://firebase.google.com/docs/emulator-suite/install_and_configure
- https://firebase.google.com/docs/emulator-suite/connect_firestore
- https://firebase.google.com/support/release-notes/cli
