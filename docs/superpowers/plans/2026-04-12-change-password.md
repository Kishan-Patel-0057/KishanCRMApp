# Change Password Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Allow any logged-in user to change their own password from the Settings page, with a live password requirements checker and no ability to change another user's password.

**Architecture:** New `changePasswordSchema` in the shared package validates both server and client rules. A new `PUT /api/auth/change-password` endpoint uses `request.auth.sub` so only the logged-in user's password can be changed. A new `ChangePasswordCard` React component handles the view/edit toggle, live requirements checker, and API call; it is rendered at the bottom of `SettingsPage`.

**Tech Stack:** Express 4 + TypeScript (API), bcryptjs (hashing), Zod (validation), React 18 + TypeScript (frontend), `apiFetch` utility, CSS custom properties.

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Modify | `packages/shared/src/schemas.ts` | Add `changePasswordSchema` |
| Modify | `apps/api/src/repositories/userRepository.ts` | Add `findById`, `updatePassword` |
| Modify | `apps/api/src/routes/authRoutes.ts` | Add `PUT /change-password` endpoint |
| Modify | `apps/web/src/styles.css` | Password requirements list + success hint styles |
| Create | `apps/web/src/components/ChangePasswordCard.tsx` | Full card: view/edit mode + live checker |
| Modify | `apps/web/src/pages/SettingsPage.tsx` | Import and render `<ChangePasswordCard />` |

---

## Task 1: Add changePasswordSchema to shared package

**Files:**
- Modify: `packages/shared/src/schemas.ts`

- [ ] **Step 1: Add changePasswordSchema**

In `packages/shared/src/schemas.ts`, add after `updateUserSchema`:

```typescript
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one digit")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});
```

- [ ] **Step 2: Rebuild the shared package**

```bash
cd /d/CRM/CRMApp && npm run build --workspace @crmapp/shared
```

Expected: build completes with no errors.

- [ ] **Step 3: Commit**

```bash
cd /d/CRM/CRMApp && git add packages/shared/src/schemas.ts && git commit -m "feat(shared): add changePasswordSchema"
```

---

## Task 2: Add findById and updatePassword to userRepository

**Files:**
- Modify: `apps/api/src/repositories/userRepository.ts`

- [ ] **Step 1: Add findById method**

In `apps/api/src/repositories/userRepository.ts`, add after `findByEmail`:

```typescript
  async findById(id: string) {
    const result = await query<UserRow>(
      `SELECT id, full_name AS "fullName", email, password_hash AS "passwordHash", role, is_active AS "isActive",
        created_at AS "createdAt", updated_at AS "updatedAt"
       FROM users WHERE id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  },
```

- [ ] **Step 2: Add updatePassword method**

After `findById`, add:

```typescript
  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [passwordHash, id],
    );
  },
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
cd /d/CRM/CRMApp && npx tsc --noEmit --project apps/api/tsconfig.json
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/api/src/repositories/userRepository.ts && git commit -m "feat(api): add findById and updatePassword repository methods"
```

---

## Task 3: Add PUT /change-password endpoint to authRoutes

**Files:**
- Modify: `apps/api/src/routes/authRoutes.ts`

- [ ] **Step 1: Update imports**

Replace the top of `apps/api/src/routes/authRoutes.ts`:

```typescript
import bcrypt from "bcryptjs";
import { Router } from "express";
import { changePasswordSchema, loginSchema } from "@crmapp/shared";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { authService } from "../services/authService.js";
import { userRepository } from "../repositories/userRepository.js";
```

- [ ] **Step 2: Add PUT /change-password endpoint**

After the existing `authRouter.post("/logout", ...)` line, add:

```typescript
authRouter.put("/change-password", requireAuth, validateBody(changePasswordSchema), asyncHandler(async (request, response) => {
  const userId = request.auth!.sub;

  const user = await userRepository.findById(userId);
  if (!user) {
    return response.status(404).json({ message: "User not found" });
  }

  const passwordMatches = await bcrypt.compare(request.body.currentPassword, user.passwordHash);
  if (!passwordMatches) {
    return response.status(400).json({ message: "Current password is incorrect" });
  }

  const newHash = await bcrypt.hash(request.body.newPassword, 10);
  await userRepository.updatePassword(userId, newHash);

  return response.json({ message: "Password updated" });
}));
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
cd /d/CRM/CRMApp && npx tsc --noEmit --project apps/api/tsconfig.json
```

Expected: No errors.

- [ ] **Step 4: Manual API test (requires running server)**

Start dev server if not running: `npm run dev` from `/d/CRM/CRMApp`

Test with wrong current password (replace TOKEN):
```bash
curl -s -X PUT http://localhost:4000/api/auth/change-password \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"wrongpass","newPassword":"NewPass@123"}' | jq .
```
Expected: `{"message":"Current password is incorrect"}`

Test with correct current password:
```bash
curl -s -X PUT http://localhost:4000/api/auth/change-password \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"Admin@123","newPassword":"NewPass@123"}' | jq .
```
Expected: `{"message":"Password updated"}`

- [ ] **Step 5: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/api/src/routes/authRoutes.ts && git commit -m "feat(api): add PUT /auth/change-password endpoint"
```

---

## Task 4: Add CSS for password requirements list and success hint

**Files:**
- Modify: `apps/web/src/styles.css`

- [ ] **Step 1: Append CSS to end of styles.css**

```css
/* ── Change Password Card ── */
.password-view {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.password-dots {
  color: var(--muted);
  font-size: 1.1rem;
  letter-spacing: 0.2em;
}

/* ── Password requirements list ── */
.pw-requirements {
  margin: 0.4rem 0 0.75rem;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.25rem;
}

.pw-requirements li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  color: var(--muted);
  transition: color 0.15s;
}

.pw-requirements li.met {
  color: #1A9E6E;
}

.pw-requirements li.met::before {
  content: "✅";
  font-size: 0.72rem;
}

.pw-requirements li:not(.met)::before {
  content: "❌";
  font-size: 0.72rem;
}

/* ── Password label with info icon ── */
.pw-label-row {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--muted);
  font-size: inherit;
}

.pw-info-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.65rem;
  font-weight: 700;
  cursor: default;
  flex-shrink: 0;
}

/* ── Success hint (auto-dismisses) ── */
.success-hint {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #E8F8F0;
  color: #1A9E6E;
  border-radius: 12px;
  padding: 0.6rem 1rem;
  font-size: 0.85rem;
  font-weight: 600;
  margin-top: 0.75rem;
}

[data-theme="dark"] .success-hint {
  background: rgba(26, 158, 110, 0.15);
  color: #3DC890;
}
```

- [ ] **Step 2: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/styles.css && git commit -m "feat(web): add CSS for change password card and requirements list"
```

---

## Task 5: Create ChangePasswordCard component

**Files:**
- Create: `apps/web/src/components/ChangePasswordCard.tsx`

- [ ] **Step 1: Create the file**

```tsx
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiFetch } from "../lib/api.js";

const REQUIREMENTS = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter (A–Z)", test: (p: string) => /[A-Z]/.test(p) },
  { label: "At least one digit (0–9)", test: (p: string) => /[0-9]/.test(p) },
  { label: "One special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export function ChangePasswordCard() {
  const [editing, setEditing] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const reset = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
    setFieldErrors({});
    setEditing(false);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const errors: Record<string, string> = {};
    if (!currentPassword) errors.currentPassword = "Current password is required";
    const unmet = REQUIREMENTS.filter((r) => !r.test(newPassword));
    if (unmet.length > 0) errors.newPassword = unmet[0].label;
    if (newPassword !== confirmPassword) errors.confirmPassword = "Passwords do not match";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    try {
      await apiFetch("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      reset();
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <h2>Security</h2>

      {success && (
        <div className="success-hint">
          ✅ Password updated successfully
        </div>
      )}

      {!editing ? (
        <div className="password-view">
          <span style={{ color: "var(--muted)", fontSize: "0.9rem" }}>Password</span>
          <span className="password-dots">••••••••</span>
          <button type="button" className="btn-edit" onClick={() => setEditing(true)}>
            Change
          </button>
        </div>
      ) : (
        <>
          {error ? <div className="error-banner" style={{ marginBottom: "1rem" }}>{error}</div> : null}
          <form onSubmit={onSubmit}>
            <label>
              Current Password
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
              />
              {fieldErrors.currentPassword ? <span className="field-error">{fieldErrors.currentPassword}</span> : null}
            </label>
            <label>
              <span className="pw-label-row">
                New Password
                <span className="pw-info-icon" title="Password requirements">i</span>
              </span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />
              {fieldErrors.newPassword ? <span className="field-error">{fieldErrors.newPassword}</span> : null}
            </label>
            <ul className="pw-requirements">
              {REQUIREMENTS.map((req) => (
                <li key={req.label} className={req.test(newPassword) ? "met" : ""}>
                  {req.label}
                </li>
              ))}
            </ul>
            <label>
              Confirm Password
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
              {fieldErrors.confirmPassword ? <span className="field-error">{fieldErrors.confirmPassword}</span> : null}
            </label>
            <div className="modal__actions" style={{ justifyContent: "flex-start", marginTop: "1rem" }}>
              <button type="button" className="ghost-button" onClick={reset} disabled={saving}>
                Cancel
              </button>
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Password"}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
cd /d/CRM/CRMApp && npx tsc --noEmit --project apps/web/tsconfig.json
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/components/ChangePasswordCard.tsx && git commit -m "feat(web): add ChangePasswordCard component with live requirements checker"
```

---

## Task 6: Wire ChangePasswordCard into SettingsPage

**Files:**
- Modify: `apps/web/src/pages/SettingsPage.tsx`

- [ ] **Step 1: Add import and render the card**

Replace the full contents of `apps/web/src/pages/SettingsPage.tsx` with:

```tsx
import { SectionHeader } from "../components/SectionHeader.js";
import { ChangePasswordCard } from "../components/ChangePasswordCard.js";
import { useUiConfig } from "../features/config/UiConfigContext.js";

export function SettingsPage() {
  const { config } = useUiConfig();

  return (
    <div className="page-stack">
      <SectionHeader
        title="Settings"
        description="Manage your account and configure workspace preferences."
      />
      {(config?.settingsSections ?? []).map((section) => (
        <section className="panel" key={section.title}>
          <h2>{section.title}</h2>
          <ul className="plain-list">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
      <ChangePasswordCard />
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
cd /d/CRM/CRMApp && npx tsc --noEmit --project apps/web/tsconfig.json
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/pages/SettingsPage.tsx && git commit -m "feat(web): add ChangePasswordCard to SettingsPage"
```

---

## Task 7: End-to-end verification

- [ ] **Step 1: Start the dev server**

```bash
cd /d/CRM/CRMApp && npm run dev
```

- [ ] **Step 2: Sign in as Admin and verify**

1. Go to `http://localhost:5173/login`, sign in as `admin@crmapp.local` / `Admin@123`
2. Navigate to **Settings** via the sidebar
3. A **Security** card is visible at the bottom with "Password ••••••••  [Change]"
4. Click **Change** — the form expands with three password fields
5. The requirements list appears below New Password showing all 4 items as ❌
6. Type in New Password field — requirements turn ✅ one by one as satisfied
7. Enter wrong current password → click Save Password → error "Current password is incorrect" shown inline
8. Enter correct current password (`Admin@123`), valid new password (`NewPass@123!`), confirm → click Save Password
9. Form collapses, green "✅ Password updated successfully" hint appears for ~3 seconds then disappears
10. Sign out and sign back in with the **new** password → login succeeds

- [ ] **Step 3: Sign in as Sales Rep and verify**

1. Sign in as `rep@crmapp.local` / `Rep@1234`
2. Navigate to Settings — Security card is visible (all users can change their own password)
3. Change password successfully with valid credentials

- [ ] **Step 4: Verify Cancel resets the form**

1. Click Change, type some text into fields
2. Click Cancel — form collapses, all fields cleared
