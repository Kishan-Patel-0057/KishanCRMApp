# Change Password — Design Spec
**Date:** 2026-04-12  
**Status:** Approved

---

## Overview

Any logged-in user (admin or sales rep) can change their own password from the Settings page. No user — including admins — can change another user's password. The feature lives in a "Security" card at the bottom of `SettingsPage.tsx`, toggling between a read-only view and an inline edit form.

---

## Scope

- New `PUT /api/auth/change-password` endpoint (authenticated, no admin requirement)
- New `changePasswordSchema` in shared package
- New `updatePassword(id, hash)` repository method
- New `ChangePasswordCard` frontend component
- Live password requirements checker with ⓘ icon on New Password field
- No admin-only restriction — every user manages their own password only

---

## Access Control

- Endpoint requires valid JWT (`requireAuth` middleware) — any role allowed
- The user ID is taken from `request.auth.sub` (the logged-in user) — no `:id` param, no way to target another user
- No `isAdmin` middleware

---

## API

### `PUT /api/auth/change-password`

**Auth:** `requireAuth` only  
**Body:** `{ currentPassword: string, newPassword: string }`

**Validation (Zod — `changePasswordSchema`):**
- `currentPassword`: `z.string().min(1)`
- `newPassword`: `z.string().min(8)` with regex refinements:
  - At least one uppercase letter: `/[A-Z]/`
  - At least one digit: `/[0-9]/`
  - At least one special character: `/[^A-Za-z0-9]/`

**Logic:**
1. Load user by `request.auth.sub` via `userRepository.findById(id)`
2. Compare `currentPassword` against stored hash with `bcrypt.compare`
3. If mismatch → `400 { message: "Current password is incorrect" }`
4. Hash `newPassword` with `bcrypt.hash(newPassword, 10)`
5. Call `userRepository.updatePassword(id, newHash)`
6. Return `200 { message: "Password updated" }`

**Error responses:**
| Status | Message |
|--------|---------|
| 400 | Current password is incorrect |
| 400 | Validation error (weak password) |
| 401 | Authentication required |

---

## Repository

### New method: `findById(id)`
Already needed for the change-password flow (looking up the current user by ID from the JWT). Add to `userRepository.ts`:

```typescript
async findById(id: string): Promise<UserRow | null>
```

Returns full row including `passwordHash`. Returns `null` if not found.

### New method: `updatePassword(id, passwordHash)`

```typescript
async updatePassword(id: string, passwordHash: string): Promise<void>
```

Runs `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`.

---

## Frontend

### Settings Page

`SettingsPage.tsx` renders the existing `settingsSections` from config, then renders `<ChangePasswordCard />` below as a standalone panel.

### `ChangePasswordCard` component

**File:** `apps/web/src/components/ChangePasswordCard.tsx`

#### View mode (default)
```
┌─ Security ──────────────────────────────────────────┐
│  Password    ••••••••                    [Change]    │
└─────────────────────────────────────────────────────┘
```

#### Edit mode (after clicking Change)
```
┌─ Security ──────────────────────────────────────────┐
│  Current Password  [____________________________]   │
│  New Password ⓘ   [____________________________]   │
│  Confirm Password  [____________________________]   │
│                              [Cancel] [Save Password]│
└─────────────────────────────────────────────────────┘
```

**State:**
- `editing: boolean` — toggle between view/edit mode
- `currentPassword`, `newPassword`, `confirmPassword`: string
- `saving: boolean`
- `error: string | null` — API-level error (e.g. wrong current password)
- `fieldErrors: Record<string, string>` — per-field validation
- `success: boolean` — triggers "Password updated" green hint for 3 seconds

**On Save:**
1. Client-side validation first:
   - currentPassword not empty
   - newPassword meets all 4 requirements
   - confirmPassword matches newPassword
2. Call `PUT /api/auth/change-password`
3. On success: collapse to view mode, show success hint for 3 seconds (auto-dismiss)
4. On error: show inline error banner, stay in edit mode

**On Cancel:** reset all fields, collapse to view mode, no changes.

---

## Live Password Requirements Checker

Shown via a **ⓘ icon** next to the "New Password" label. Clicking the icon toggles a small popover (or it can be shown inline below the field — always visible once in edit mode for better UX).

**Requirements displayed:**

| Rule | Regex |
|------|-------|
| At least 8 characters | `length >= 8` |
| One uppercase letter (A–Z) | `/[A-Z]/` |
| At least one digit (0–9) | `/[0-9]/` |
| One special character | `/[^A-Za-z0-9]/` |

Each requirement shows:
- ✅ green check — satisfied
- ❌ grey/red — not yet met

Updates in real-time as the user types into the New Password field. The same 4 rules are enforced by `changePasswordSchema` on the backend.

**Placement:** The requirements list is always visible below the New Password field while in edit mode (not hidden behind the icon click). The ⓘ icon is decorative/accessible label only.

---

## Frontend Files

| File | Action | Description |
|------|--------|-------------|
| `apps/web/src/components/ChangePasswordCard.tsx` | Create | Full card component — view + edit mode + requirements checker |
| `apps/web/src/pages/SettingsPage.tsx` | Modify | Import and render `<ChangePasswordCard />` at the bottom |
| `apps/web/src/styles.css` | Modify | Add styles for requirements list, success hint, ⓘ icon |

---

## UI Details

- Card uses `.panel` class (consistent with rest of settings)
- "Change" button: soft blue outlined (`.btn-edit` style)
- "Save Password" button: default blue gradient pill button
- "Cancel" button: `.ghost-button`
- Error banner: `.error-banner` class
- Success hint: `.hint-panel` class (existing, already styled green/blue in the app)
- Requirements list items: small font, green ✅ / grey ❌ icons

---

## Out of Scope

- Admin resetting another user's password
- Forgot password / email reset flow
- Password history (prevent reuse)
- Session invalidation on password change (other sessions remain valid)
