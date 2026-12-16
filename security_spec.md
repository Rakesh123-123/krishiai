# KrishiAI Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: User profiles (`/users/{userId}`) contain email, mobile, and farm location. Only the authenticated owner (`request.auth.uid == userId`) or a verified admin (`isAdmin()`) may read or list user profiles.
2. **No Self-Assigned Roles**: On `/users/{userId}` creation, `role` MUST be `'farmer'` and `accountStatus` MUST be `'active'` unless written by an existing verified admin. Users can never escalate their own `role` or modify `accountStatus`.
3. **Owner Subcollection Binding**: Every subcollection document under `/users/{userId}/...` MUST have `ownerId == userId` and `ownerId == request.auth.uid` on create, and `ownerId` is immutable on update.
4. **Server Timestamps**: Every `createdAt` and `updatedAt` field MUST equal `request.time`.
5. **Verified Admin Gate**: `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true` AND either `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` OR `request.auth.token.email == 'rb1794380@gmail.com'`.
6. **Knowledge Articles**: Published articles (`published == true`) are readable; unpublished drafts and all writes/deletes are restricted to `isAdmin()`.
7. **Support Tickets**: Users can create tickets only with `ownerId == request.auth.uid` and `status == 'open'`, read/list only their own tickets (`resource.data.ownerId == request.auth.uid`), and only admins can mark tickets `'resolved'`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Role Escalation**: `CREATE /users/u1` with `{ role: "admin", ... }` by non-admin -> DENIED.
2. **Profile Role Tampering**: `UPDATE /users/u1` changing `role` to `"admin"` or `accountStatus` to `"active"` -> DENIED.
3. **Cross-User PII Read**: `GET /users/u2` as `u1` -> DENIED.
4. **Blanket User List Scraping**: `LIST /users` as non-admin `u1` -> DENIED.
5. **Ghost Field Injection**: `CREATE /users/u1/farms/f1` with extra field `{ isVerified: true }` -> DENIED.
6. **ID Poisoning**: `CREATE /users/u1/farms/../../other` or 500-char ID -> DENIED by `isValidId()`.
7. **Owner Spoofing**: `CREATE /users/u1/farms/f1` with `{ ownerId: "u2" }` -> DENIED.
8. **Timestamp Forgery**: `CREATE /users/u1/farms/f1` with backdated `createdAt` -> DENIED (`createdAt != request.time`).
9. **Unverified Admin Email Spoof**: `READ /aiUsageLogs` with `email: "rb1794380@gmail.com"` and `email_verified: false` -> DENIED.
10. **Non-Admin Knowledge Write**: `CREATE /knowledgeArticles/k1` as normal farmer -> DENIED.
11. **Ticket Status Shortcutting**: `CREATE /supportTickets/t1` with `{ status: "resolved" }` or `UPDATE` by owner to `"resolved"` -> DENIED.
12. **Denial-of-Wallet Oversized String**: `CREATE /users/u1/chatMessages/m1` with 50,000-char `text` -> DENIED (`size() <= 4000`).
