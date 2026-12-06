# Time To Time — Hosting and Region Research

**Status:** Current official-documentation review; proposed deployment direction only  
**Reviewed:** 6 December 2026  
**No infrastructure was provisioned and no billing setting was changed.**

## 1. Decision context

The application direction is Next.js App Router with Firebase Authentication and Cloud Firestore. The business and initial administrators are in Hyderabad. The local Firebase CLI configuration records asia-south1 (Mumbai) as the intended Firestore region, but the cloud database does not exist yet.

A Firestore database's location cannot be changed after provisioning. The region must therefore be confirmed before creation.

## 2. Verified platform facts

### Cloud Firestore

- Official Firestore location documentation lists asia-south1 (Mumbai) and asia-south2 (Delhi).
- Firestore advises placing data close to users and services that access it.
- Once a database is provisioned, its location cannot be changed.
- Regional Firestore has a published monthly uptime SLA of at least 99.99%; the selected location also affects pricing.

Official source: https://firebase.google.com/docs/firestore/locations

### Firebase App Hosting

- App Hosting supports Next.js 13.5 and higher.
- Its currently documented primary regions include asia-southeast1 (Singapore) and asia-east1 (Taiwan), but not Mumbai or Delhi.
- Uncached dynamic content is served from the selected App Hosting primary region.
- App Hosting integrates with GitHub through Developer Connect and uses Cloud Build, Cloud Run, Cloud CDN and Secret Manager.
- App Hosting requires the Firebase project to be on the Blaze pay-as-you-go plan. Published no-cost usage limits apply, but usage beyond them is billed. Budget alerts and spend controls are recommended.

Official sources:
- https://firebase.google.com/docs/app-hosting/about-app-hosting
- https://firebase.google.com/docs/app-hosting/costs
- https://firebase.google.com/docs/app-hosting/get-started

### Firebase Hosting plus Cloud Run

- Firebase Hosting provides a global CDN for static web content.
- Firebase Hosting can rewrite requests to a Cloud Run container.
- The official Hosting documentation lists asia-south1 (Mumbai) as a supported Cloud Run rewrite region.
- The documented “best performance” colocated Hosting/Cloud Run region list does not include Mumbai. This needs measurement; support for a rewrite region is not a latency guarantee.
- Cloud Run itself is available in asia-south1 (Mumbai).
- Google's Cloud Run guidance says to consider both user proximity and the location of connected Google Cloud products, because cross-region use can affect latency and cost.
- Native Firebase Hosting rewrites to Cloud Run require Cloud Run ingress set to All. The application must still enforce authentication and authorization on every private route; do not assume a Hosting rewrite is an access-control boundary.

Official sources:
- https://firebase.google.com/docs/hosting
- https://firebase.google.com/docs/hosting/cloud-run
- https://cloud.google.com/run/docs/locations

## 3. Options

| Option | Benefits | Trade-offs |
|---|---|---|
| Firebase App Hosting in Singapore + Firestore Mumbai | Simplest managed Next.js/GitHub integration; supported Next.js framework flow | Dynamic app and database are in different regions; App Hosting requires Blaze; no India App Hosting region is currently listed |
| Firebase Hosting CDN + Next.js container on Cloud Run Mumbai + Firestore Mumbai | Places server runtime near the proposed database; static assets use global CDN; Mumbai rewrite is documented as supported | More deployment/CI/container/IAM work; native rewrite ingress requirement; verify dynamic latency and billing |
| Cloud Run Mumbai serving the whole application directly | Simple regional runtime close to Firestore | Loses Firebase Hosting's global static CDN unless paired with Hosting; custom-domain/CDN/deployment configuration needs review |

## 4. Proposed direction

**Proposed:** use Firebase Hosting for the public/static delivery layer and a containerized Next.js server on Cloud Run in asia-south1 (Mumbai), colocated with the intended Firestore database region.

Reasons:
- Time To Time's primary operations and administrators are in Hyderabad.
- The dynamic server will make frequent authenticated Firestore reads/writes.
- Mumbai is an available Cloud Run and Firestore region.
- Firebase Hosting supports rewrites to a Cloud Run service in asia-south1.

This is a provisional engineering preference, not an approved production region or a promise of measured performance. Test end-to-end latency from Hyderabad and verify the current Hosting rewrite behaviour before committing to deployment.

**Important billing correction:** the official Firebase Hosting-to-Cloud-Run guide requires a Cloud Billing account to use Cloud Run. Associating a billing account with a Spark Firebase project upgrades it to Blaze. Firebase App Hosting also requires Blaze. Therefore this architecture is not an approved no-cost path. Do not attach billing, upgrade the project or create billable resources without explicit owner approval and a reviewed spend budget. See the official Cloud Run guide: https://firebase.google.com/docs/hosting/cloud-run and App Hosting costs: https://firebase.google.com/docs/app-hosting/costs.

Firebase App Hosting in Singapore remains the simpler alternative if the owner prefers the managed GitHub deployment workflow over regional co-location. The measured performance/cost difference should inform the final decision.

## 5. Billing and provisioning gates

**Deployment status: BLOCKED pending explicit billing approval.** Both the current Cloud Run candidate and App Hosting alternative require billing configuration/Blaze. Firebase Hosting's static CDN alone does not provide the complete dynamic Next.js server/API architecture in this plan.

- Do not upgrade the Firebase project to Blaze without explicit owner approval.
- Do not create the Firestore database until the owner confirms its permanent region after reviewing the trade-offs.
- Do not create Cloud Run, App Hosting, Hosting backends, Artifact Registry repositories or other billable resources before billing approval.
- Before deployment, estimate costs for Cloud Run CPU/memory/requests, Cloud Build, Artifact Registry, Hosting bandwidth, Storage, logs, Firestore reads/writes/storage/indexes and any network egress.
- Configure budget alerts, maximum instance limits and appropriate scale-to-zero/minimum-instance settings after reviewing reliability and cost requirements.
- Use a non-production environment and synthetic data for deployment rehearsals.
- Keep secrets in Secret Manager/runtime configuration, not GitHub files.

## 6. Validation checklist before production

- Confirm actual Firestore region availability and permanence in the Firebase Console immediately before database creation.
- Confirm Firebase Hosting rewrite support and Cloud Run region at deployment time.
- Test public pages, admin login/session, private APIs, file upload/download and error paths.
- Confirm Cloud Run service ingress and invoker permissions; test that direct service URL access cannot bypass application-level authorization.
- Measure uncached request latency from Hyderabad to the app and Firestore.
- Load-test critical transactions and verify cost/scale limits.
- Confirm rollback, logs, secrets and backup/restore strategy.

This document records current public documentation and a proposal. It does not authorize billing changes, resource creation or deployment.
