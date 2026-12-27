# Security Specification & Invariants

## Core Invariants
1. **Default Deny**: All unknown Firestore paths are denied (`allow read, write: if false`).
2. **Admin Identity**: Only verified Google accounts matching the permanent admin emails (`moeezjutt2000@gmail.com` or `abdulwadood5478@gmail.com`, `email_verified == true`) satisfy `isAdmin()`. Neither permanent admin can be demoted, suspended, or removed.
3. **Self-Assigned Role Prevention**: A user creating `/users/{uid}` MUST set `role == 'user'`, `status == 'active'`, and `uid == request.auth.uid`. Users can never elevate their own role or unsuspend themselves.
4. **PII Isolation**: Raw `email` and `phone` live strictly under `/applications/{trackingId}/private/contact` and `/users/{uid}/private/contact`, never on public-readable documents.
5. **No Public List Scraping**: `allow list` on `/applications` requires `isAdmin()` or `resource.data.ownerUid == request.auth.uid`. Unauthenticated users may only fetch a single application by exact `DYH-YYYY-XXXX` ID (`allow get`).
6. **Temporal & Schema Integrity**: Every write passes its `isValid[Entity]()` validator enforcing `hasAll`/`hasOnly` keys, string lengths, number bounds, and server timestamps (`request.time`).
7. **Immutable Fields**: `ownerUid`, `trackingId`, and `createdAt` cannot change on update.

## Dirty Dozen Test Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/settings/public` changing `applyPortalUrl`.
2. Non-admin verified user updating `/settings/public` `tierRates`.
3. Spoofed admin email with `email_verified: false` reading `/applications` list.
4. Applicant creating `/users/{uid}` with `role: "admin"`.
5. Applicant updating `/users/{uid}` with shadow field `{ isVerified: true }`.
6. Unauthenticated `list` query on `/applications`.
7. Non-owner reading `/applications/DYH-2026-8412/private/contact`.
8. Non-admin changing `status` to `"Approved"` on their own application.
9. Creating an application with `requestedAmount: 999999999`.
10. Creating an application with invalid tracking ID (`../../etc/passwd`).
11. Creating an application with forged `ownerUid` belonging to another user.
12. Updating a `Disbursed` (terminal) application as a non-admin user.
