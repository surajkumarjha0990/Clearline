# Security Specification — Clearline English

## 1. Data Invariants
- A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by its verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). No user can list `/users` or read another user's email or stats.
- Every subcollection document (`sessions`, `lessonProgress`, `savedVocab`) requires an existing parent profile document at `/users/{userId}` (Master Gate) and strict `ownerId == request.auth.uid && userId == request.auth.uid`.
- Every `PracticeSession` is created directly in terminal state `status: 'completed'` and is immutable afterward (no updates allowed). `score <= totalQuestions`.
- `createdAt` must equal `request.time` on creation and never change on update. `updatedAt` must equal `request.time` on create and update.
- No shadow fields (`hasAll` + `hasOnly` on create; `diff().affectedKeys().hasOnly(...)` on update).

## 2. Dirty Dozen Attack Payloads
1. **Cross-User Profile Read**: User B executes `get('/users/userA')` -> `PERMISSION_DENIED`.
2. **Users Collection Scrape**: Any user executes `list('/users')` -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: User with `email_verified: false` creates `/users/userA` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Create `/users/userA` with extra `isAdmin: true` -> `PERMISSION_DENIED`.
5. **Owner Spoofing**: User B creates `/users/userB/sessions/s1` with `ownerId: 'userA'` -> `PERMISSION_DENIED`.
6. **Orphan Subcollection Write**: Create `/users/userA/sessions/s1` before `/users/userA` exists -> `PERMISSION_DENIED`.
7. **Forged Timestamp**: Create `/users/userA` with client-supplied past `createdAt` -> `PERMISSION_DENIED`.
8. **Score Overflow**: Create `/users/userA/sessions/s1` with `score: 20, totalQuestions: 10` -> `PERMISSION_DENIED`.
9. **Terminal State Tampering**: Update `/users/userA/sessions/s1` to change `score` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Create `/users/userA/savedVocab/` with a 300-character or `$bad!` ID -> `PERMISSION_DENIED`.
11. **Value Poisoning on Update**: Update `/users/userA` setting `dailyGoalMinutes: 9999` -> `PERMISSION_DENIED`.
12. **Unscoped List Abuse**: User B lists `/users/userA/sessions` -> `PERMISSION_DENIED`.
