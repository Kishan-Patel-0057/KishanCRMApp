# Change Password Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `ChangePasswordCard` with eye-toggle buttons on all 3 fields, a segmented 4-block strength bar, a same-password check, and updated CSS (no backend changes).

**Architecture:** Pure frontend change across two files. `ChangePasswordCard.tsx` gets new state for eye toggles, a `getStrength` helper, and updated JSX. `styles.css` gets new classes for the wrapper/eye button, strength bar, and a `@keyframes` fade on the success banner. All existing validation logic and API call are preserved.

**Tech Stack:** React 18, TypeScript, Vitest + @testing-library/react (jsdom), plain CSS custom properties

---

## File Map

| File | Action | Responsibility |
|------|--------|---------------|
| `apps/web/src/components/ChangePasswordCard.test.tsx` | Create | All behaviour tests for the redesigned component |
| `apps/web/src/components/ChangePasswordCard.tsx` | Modify | Eye toggles, strength bar, same-password check, SVG icons, reset fix |
| `apps/web/src/styles.css` | Modify | New `.btn-change-pw`, `.pw-input-wrapper`, `.pw-eye-btn`, `.pw-strength-*`, updated `.pw-requirements`, `@keyframes pw-fade-in`; remove `.pw-info-icon` / `.pw-label-row` |

---

## Task 1: Write Failing Tests

**Files:**
- Create: `apps/web/src/components/ChangePasswordCard.test.tsx`

- [ ] **Step 1: Create the test file**

`apps/web/src/components/ChangePasswordCard.test.tsx`:
```tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ChangePasswordCard } from "./ChangePasswordCard.js";

vi.mock("../lib/api.js", () => ({
  apiFetch: vi.fn(),
}));

import { apiFetch } from "../lib/api.js";

const enterEditMode = () => {
  fireEvent.click(screen.getByRole("button", { name: /change password/i }));
};

describe("ChangePasswordCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders in view mode by default — no form visible", () => {
    render(<ChangePasswordCard />);
    expect(screen.getByRole("button", { name: /change password/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /save password/i })).toBeNull();
  });

  it("clicking Change Password reveals the edit form", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    expect(screen.getByRole("button", { name: /save password/i })).toBeTruthy();
  });

  it("toggles current password visibility independently", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    const input = screen.getByLabelText(/current password/i) as HTMLInputElement;
    expect(input.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: /show current password/i }));
    expect(input.type).toBe("text");
    fireEvent.click(screen.getByRole("button", { name: /hide current password/i }));
    expect(input.type).toBe("password");
  });

  it("toggling new password eye does not affect current password input", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    const currentInput = screen.getByLabelText(/current password/i) as HTMLInputElement;
    fireEvent.click(screen.getByRole("button", { name: /show new password/i }));
    expect(currentInput.type).toBe("password");
  });

  it("toggling confirm password eye does not affect other inputs", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    const currentInput = screen.getByLabelText(/current password/i) as HTMLInputElement;
    const newInput = screen.getByLabelText(/new password/i) as HTMLInputElement;
    fireEvent.click(screen.getByRole("button", { name: /show confirm password/i }));
    expect(currentInput.type).toBe("password");
    expect(newInput.type).toBe("password");
  });

  it("strength bar is hidden when new password field is empty", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    expect(screen.queryByText(/^(Weak|Fair|Good|Strong)$/)).toBeNull();
  });

  it("strength bar shows Weak when 1 requirement is met", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "A" → uppercase ✓ only (length < 8, no digit, no special) = 1 met
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: "A" } });
    expect(screen.getByText("Weak")).toBeTruthy();
  });

  it("strength bar shows Fair when 2 requirements are met", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "A1" → uppercase ✓, digit ✓ (length < 8, no special) = 2 met
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: "A1" } });
    expect(screen.getByText("Fair")).toBeTruthy();
  });

  it("strength bar shows Good when 3 requirements are met", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "Abc12345" → length ✓, uppercase ✓, digit ✓ (no special) = 3 met
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: "Abc12345" } });
    expect(screen.getByText("Good")).toBeTruthy();
  });

  it("strength bar shows Strong when all 4 requirements are met", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "Abc1234!" → length ✓, uppercase ✓, digit ✓, special ✓ = 4 met
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: "Abc1234!" } });
    expect(screen.getByText("Strong")).toBeTruthy();
  });

  it("shows field error when new password matches current password", async () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "SamePass1!" meets all 4 requirements — ensures the same-password check fires before requirements check
    fireEvent.change(screen.getByLabelText(/current password/i), { target: { value: "SamePass1!" } });
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: "SamePass1!" } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: "SamePass1!" } });
    fireEvent.click(screen.getByRole("button", { name: /save password/i }));
    await waitFor(() => {
      expect(screen.getByText("New password must differ from your current one")).toBeTruthy();
    });
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("Cancel button resets fields and returns to view mode", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    fireEvent.change(screen.getByLabelText(/current password/i), { target: { value: "typed" } });
    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(screen.queryByRole("button", { name: /save password/i })).toBeNull();
    expect(screen.getByRole("button", { name: /change password/i })).toBeTruthy();
  });

  it("eye toggle state resets to hidden after Cancel", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    fireEvent.click(screen.getByRole("button", { name: /show current password/i }));
    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    enterEditMode();
    const input = screen.getByLabelText(/current password/i) as HTMLInputElement;
    expect(input.type).toBe("password");
  });

  it("shows success banner and collapses form after successful save", async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce({ message: "Password updated" });
    render(<ChangePasswordCard />);
    enterEditMode();
    fireEvent.change(screen.getByLabelText(/current password/i), { target: { value: "OldPass1!" } });
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: "NewPass1!" } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: "NewPass1!" } });
    fireEvent.click(screen.getByRole("button", { name: /save password/i }));
    await waitFor(() => {
      expect(screen.getByText("Password updated successfully")).toBeTruthy();
    });
    expect(screen.queryByRole("button", { name: /save password/i })).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests to confirm new-behavior tests fail**

```bash
cd d:/CRM/CRMApp && npm run test --workspace @crmapp/web
```

Expected: Tests for eye toggles, strength bar, same-password check, and "Change Password" button name fail. Tests for view mode default and basic form flow may pass. That is correct — proceed to Task 2.

---

## Task 2: Implement the Updated ChangePasswordCard

**Files:**
- Modify: `apps/web/src/components/ChangePasswordCard.tsx`

- [ ] **Step 1: Replace the file contents**

`apps/web/src/components/ChangePasswordCard.tsx`:
```tsx
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiFetch } from "../lib/api.js";

const REQUIREMENTS = [
  { label: "8+ characters", test: (p: string) => p.length >= 8 },
  { label: "Uppercase (A–Z)", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Digit (0–9)", test: (p: string) => /[0-9]/.test(p) },
  { label: "Special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

type StrengthLevel = "weak" | "fair" | "good" | "strong";

function getStrength(password: string): { level: StrengthLevel | null; label: string; count: number } {
  if (!password) return { level: null, label: "", count: 0 };
  const count = REQUIREMENTS.filter((r) => r.test(password)).length;
  if (count <= 1) return { level: "weak", label: "Weak", count };
  if (count === 2) return { level: "fair", label: "Fair", count };
  if (count === 3) return { level: "good", label: "Good", count };
  return { level: "strong", label: "Strong", count };
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="pw-req-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function CircleIcon() {
  return (
    <svg className="pw-req-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

export function ChangePasswordCard() {
  const [editing, setEditing] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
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
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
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
    if (currentPassword && newPassword === currentPassword) {
      errors.newPassword = "New password must differ from your current one";
    }
    const unmet = REQUIREMENTS.filter((r) => !r.test(newPassword));
    if (unmet.length > 0 && !errors.newPassword) {
      errors.newPassword = "Password does not meet all requirements";
    }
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

  const strength = getStrength(newPassword);

  return (
    <section className="panel">
      <h2 style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
        <LockIcon /> Security
      </h2>

      {success && (
        <div className="success-hint">
          Password updated successfully
        </div>
      )}

      {!editing ? (
        <div className="password-view">
          <span style={{ color: "var(--muted)", fontSize: "0.9rem" }}>Password</span>
          <span className="password-dots">••••••••</span>
          <button type="button" className="btn-change-pw" onClick={() => setEditing(true)}>
            Change Password
          </button>
        </div>
      ) : (
        <>
          {error ? <div className="error-banner" style={{ marginBottom: "1rem" }}>{error}</div> : null}
          <form onSubmit={onSubmit}>
            <label>
              Current Password
              <div className="pw-input-wrapper">
                <input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="pw-eye-btn"
                  onClick={() => setShowCurrent((v) => !v)}
                  aria-label={showCurrent ? "Hide current password" : "Show current password"}
                >
                  {showCurrent ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {fieldErrors.currentPassword ? <span className="field-error">{fieldErrors.currentPassword}</span> : null}
            </label>

            <label>
              New Password
              <div className="pw-input-wrapper">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="pw-eye-btn"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? "Hide new password" : "Show new password"}
                >
                  {showNew ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {fieldErrors.newPassword ? <span className="field-error">{fieldErrors.newPassword}</span> : null}
            </label>

            {strength.level !== null && (
              <div className="pw-strength-bar">
                {([1, 2, 3, 4] as const).map((n) => (
                  <span
                    key={n}
                    className={`pw-strength-block${n <= strength.count ? ` pw-strength-block--${strength.level}` : ""}`}
                  />
                ))}
                <span className={`pw-strength-label pw-strength-label--${strength.level}`}>
                  {strength.label}
                </span>
              </div>
            )}

            <ul className="pw-requirements" aria-label="Password requirements" aria-live="polite">
              {REQUIREMENTS.map((req) => {
                const met = req.test(newPassword);
                return (
                  <li key={req.label} className={met ? "met" : ""}>
                    {met ? <CheckIcon /> : <CircleIcon />}
                    {req.label}
                  </li>
                );
              })}
            </ul>

            <label>
              Confirm Password
              <div className="pw-input-wrapper">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="pw-eye-btn"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {fieldErrors.confirmPassword ? <span className="field-error">{fieldErrors.confirmPassword}</span> : null}
            </label>

            <div className="card-actions">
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

- [ ] **Step 2: Run tests to verify they pass**

```bash
cd d:/CRM/CRMApp && npm run test --workspace @crmapp/web
```

Expected: All tests in `ChangePasswordCard.test.tsx` pass. The existing `App.test.tsx` also passes.

- [ ] **Step 3: Commit**

```bash
cd d:/CRM/CRMApp && git add apps/web/src/components/ChangePasswordCard.tsx apps/web/src/components/ChangePasswordCard.test.tsx && git commit -m "feat: redesign ChangePasswordCard with eye toggles, strength bar, same-password check"
```

---

## Task 3: Update styles.css

**Files:**
- Modify: `apps/web/src/styles.css`

- [ ] **Step 1: Add `.btn-change-pw`**

Find in `styles.css`:
```css
/* ── Small action buttons (table row) ── */
.btn-edit {
```

Insert **before** that block:
```css
/* ── Change Password button (settings view mode) ── */
.btn-change-pw {
  background: transparent;
  color: var(--accent);
  border: 1.5px solid var(--accent);
  border-radius: 999px;
  padding: 0.45rem 1.2rem;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
  white-space: nowrap;
}

.btn-change-pw:hover:not(:disabled) {
  background: var(--accent-soft);
}

```

- [ ] **Step 2: Add `.pw-input-wrapper` and `.pw-eye-btn`**

Find in `styles.css`:
```css
.password-view {
  display: flex;
  align-items: center;
  gap: 1rem;
}
```

Insert **after** the `.password-dots` block (after line ending `letter-spacing: 0.2em;` and `}`). The insertion point is right before `/* ── Password requirements list ── */`:

```css
/* ── Password input with eye toggle ── */
.pw-input-wrapper {
  position: relative;
  display: block;
}

.pw-input-wrapper input {
  padding-right: 2.75rem;
}

.pw-eye-btn {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  color: var(--muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: color 0.15s;
}

.pw-eye-btn:hover {
  color: var(--text);
  background: transparent;
}

```

- [ ] **Step 3: Update `.pw-requirements` to 2-column grid and remove emoji pseudo-elements**

Find:
```css
/* ── Password requirements list ── */
.pw-requirements {
  margin: 0.4rem 0 0.75rem;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.25rem;
}
```

Replace with:
```css
/* ── Password requirements list ── */
.pw-requirements {
  margin: 0.4rem 0 0.75rem;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.25rem;
}
```

Find:
```css
.pw-requirements li.met::before {
  content: "\2705";
  font-family: "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif;
  font-size: 0.72rem;
}

.pw-requirements li:not(.met)::before {
  content: "\274C";
  font-family: "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif;
  font-size: 0.72rem;
}
```

Replace with:
```css
.pw-req-icon {
  flex-shrink: 0;
}

.pw-requirements li.met .pw-req-icon {
  stroke: #1A9E6E;
}

.pw-requirements li:not(.met) .pw-req-icon {
  stroke: var(--muted);
}
```

- [ ] **Step 4: Add strength bar styles**

Find:
```css
/* ── Password label with info icon ── */
.pw-label-row {
```

Replace the entire `.pw-label-row` and `.pw-info-icon` blocks with the strength bar styles. Find and delete:
```css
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
```

Insert in their place:
```css
/* ── Password strength bar ── */
.pw-strength-bar {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  margin: 0.35rem 0 0.5rem;
}

.pw-strength-block {
  flex: 1;
  height: 5px;
  border-radius: 999px;
  background: var(--border);
  transition: background 0.2s;
}

.pw-strength-block--weak   { background: #E53E3E; }
.pw-strength-block--fair   { background: #ED8936; }
.pw-strength-block--good   { background: #ECC94B; }
.pw-strength-block--strong { background: #1A9E6E; }

.pw-strength-label {
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 3.5rem;
  text-align: right;
}

.pw-strength-label--weak   { color: #E53E3E; }
.pw-strength-label--fair   { color: #ED8936; }
.pw-strength-label--good   { color: #ECC94B; }
.pw-strength-label--strong { color: #1A9E6E; }

```

- [ ] **Step 5: Add `@keyframes pw-fade-in` to `.success-hint`**

Find:
```css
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
```

Replace with:
```css
/* ── Success hint (auto-dismisses) ── */
@keyframes pw-fade-in {
  from { opacity: 0; transform: translateY(-4px); }
  to   { opacity: 1; transform: translateY(0); }
}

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
  animation: pw-fade-in 0.25s ease;
}
```

- [ ] **Step 6: Run tests to confirm nothing broke**

```bash
cd d:/CRM/CRMApp && npm run test --workspace @crmapp/web
```

Expected: All tests still pass (CSS changes do not affect test output).

- [ ] **Step 7: Commit CSS changes**

```bash
cd d:/CRM/CRMApp && git add apps/web/src/styles.css && git commit -m "style: add strength bar, eye toggle, and fade-in styles for ChangePasswordCard redesign"
```

---

## Self-Review Checklist

- [x] **Spec: Eye toggles on all 3 fields** → Task 2 Step 1, three `showX` state vars + three `pw-eye-btn` buttons with `aria-label`
- [x] **Spec: Independent toggles (don't affect each other)** → Separate `useState` per field; tests in Task 1
- [x] **Spec: Segmented strength bar (4 blocks, Weak/Fair/Good/Strong)** → `getStrength` helper + `.pw-strength-bar` JSX; CSS in Task 3
- [x] **Spec: Bar hidden when new password empty** → `strength.level !== null` guard in JSX; test in Task 1
- [x] **Spec: Same-password check before requirements check** → Validation order in `onSubmit`; test in Task 1
- [x] **Spec: Eye toggle state reset on Cancel/success** → `reset()` sets `showCurrent/New/Confirm` to `false`; test in Task 1
- [x] **Spec: Requirements 2-column grid** → CSS `grid-template-columns: 1fr 1fr` in Task 3
- [x] **Spec: SVG icons replace emoji pseudo-elements** → `CheckIcon`/`CircleIcon` inline SVGs; pseudo-elements removed in Task 3
- [x] **Spec: `@keyframes` fade on success banner** → Task 3 Step 5
- [x] **Spec: Remove `.pw-info-icon` / `.pw-label-row`** → Task 3 Step 4
- [x] **Spec: `.btn-change-pw` outlined accent pill** → Task 3 Step 1
- [x] **Type consistency** → `StrengthLevel` type defined once in Task 2, used consistently in `getStrength` return and JSX class names
