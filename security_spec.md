# Security Specification & Hardening Audit

## Data Invariants
1. A player garage document at `/users/{userId}` can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId` (`isValidId(userId)`).
2. Unauthenticated users and other signed-in users receive `PERMISSION_DENIED` on every operation (`get`, `list`, `create`, `update`, `delete`).
3. Collection-level `list` on `/users` is denied by omission so user profiles and display names cannot be scraped or enumerated.
4. `uid` and `createdAt` are immutable after document creation (`incoming().uid == existing().uid && incoming().createdAt == existing().createdAt`).
5. Temporal integrity: `createdAt == request.time` on `create` and `updatedAt == request.time` on both `create` and `update`.
6. Strict key allowlists (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update) and bounded types/sizes block shadow fields and resource exhaustion ("Denial of Wallet").

## Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated read/write**: `request.auth == null` targeting `/users/userA`.
2. **Cross-user read**: Authenticated `userB` requesting `get /users/userA`.
3. **Collection scraping (`list`)**: Authenticated `userA` querying `list /users`.
4. **Unverified email write**: Authenticated `userA` with `request.auth.token.email_verified == false` writing `/users/userA`.
5. **Identity spoofing (`create`)**: `userA` creating `/users/userA` with `{ "uid": "userB", ... }`.
6. **Shadow field injection (`create`)**: `userA` creating `/users/userA` with extra `{ "isAdmin": true }`.
7. **Shadow field injection (`update`)**: `userA` updating `/users/userA` with `{ "cash": 9999999999, "role": "admin" }`.
8. **Immutable field tampering (`update`)**: `userA` updating `createdAt` or `uid` on `/users/userA`.
9. **Client-forged timestamp (`create`/`update`)**: Passing a hardcoded `Timestamp` instead of `request.time` (`serverTimestamp()`).
10. **ID poisoning (`get`/`create`)**: Path ID longer than 128 chars or containing invalid characters (`"../../etc"`).
11. **Array/Map bloat**: `unlockedCars` having > 40 elements or `carColors` map having > 40 keys or `best` map > 80 keys.
12. **Type/bound poisoning**: Negative `cash`, `laps: 99`, `displayName` > 80 chars, or non-map `upgrades` / `stats`.
