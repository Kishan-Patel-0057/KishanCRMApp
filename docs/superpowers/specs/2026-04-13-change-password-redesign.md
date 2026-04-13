# Change Password — Redesign Spec
**Date:** 2026-04-13
**Status:** Approved
**Replaces:** `2026-04-12-change-password-design.md`

---

## Overview

Redesign the existing `ChangePasswordCard` component (inline on SettingsPage) with improved visual treatment and additional functionality. No backend changes — this is a pure frontend redesign. The card stays inline (no modal, no separate page).

---

## Scope

- Redesign `ChangePasswordCard.tsx` — layout, icons, eye toggles, strength meter
- Update `styles.css` — new CSS classes, remove obsolete ones, add strength bar colors
- No API changes, no backend changes, no new routes

---

## Layout

### View Mode

```
┌─ 🔒 Security ───────────────────────────────────────┐
│  Password    ••••••••              [Change Password]  │
└──────────────────────────────────────────────────────┘
```

- Lock SVG icon inline with the "Security" `<h2>` heading
- "Change Password" button: outlined accent pill (`.btn-change-pw`) — more prominent than the old `.btn-edit` link style

### Edit Mode

```
┌─ 🔒 Security ───────────────────────────────────────┐
│  Current Password    [__________________] [👁]        │
│                                                       │
│  New Password        [__________________] [👁]        │
│  ████░░░░  Fair                                       │
│  ✓ 8 chars  ✓ Uppercase  ✗ Number  ✗ Special         │
│                                                       │
│  Confirm Password    [__________________] [👁]        │
│                                                       │
│                          [Cancel]  [Save Password]    │
└──────────────────────────────────────────────────────┘
```

---

## Functional Changes

### 1. Show/Hide Password Toggle (Eye Icon)
- All 3 fields (Current, New, Confirm) get an independent eye toggle
- Each field has its own `showCurrent`, `showNew`, `showConfirm` boolean state
- Eye icon: closed eye SVG when hidden, open eye SVG when visible
- Toggling one field does not affect the others
- Icon button is positioned inside the input's right edge (`.pw-input-wrapper` + `.pw-eye-btn`)

### 2. Segmented Password Strength Bar
- 4 equal pill-shaped blocks displayed below the New Password field
- Blocks fill based on number of requirements met:

| Requirements Met | Blocks Filled | Color | Label |
|-----------------|---------------|-------|-------|
| 1 | 1 | `#E53E3E` (red) | Weak |
| 2 | 2 | `#ED8936` (orange) | Fair |
| 3 | 3 | `#ECC94B` (yellow) | Good |
| 4 | 4 | `#1A9E6E` (green) | Strong |

- Bar is hidden when the New Password field is empty
- Label text displayed to the right of the blocks, colored to match

### 3. Same-Password Check
- Client-side validation only — no API call
- On submit: if `newPassword === currentPassword`, show field error on New Password: *"New password must differ from your current one"*
- Runs before other validation checks

### 4. Requirements Grid (2-Column)
- Always visible while in edit mode (no change to visibility logic)
- Layout changes from vertical list to `display: grid; grid-template-columns: 1fr 1fr`
- 4 requirements = 2 rows × 2 columns
- Replaces emoji `::before` pseudo-elements with inline SVG icons (`.pw-req-icon`)
- Met: green checkmark SVG; Unmet: grey circle SVG

### 5. Success Feedback
- Same 3-second auto-dismiss behaviour
- Use a CSS `@keyframes fadeIn` animation on `.success-hint` (not a transition) — keeps conditional rendering intact, animates on mount only

---

## CSS Changes

### New Classes

| Class | Purpose |
|-------|---------|
| `.pw-input-wrapper` | `position: relative` wrapper around each password input + eye button |
| `.pw-eye-btn` | Absolute-positioned icon button inside the input right edge |
| `.pw-strength-bar` | Flex row containing 4 strength blocks + label |
| `.pw-strength-block` | Individual segment — rounded pill, colored when active |
| `.pw-strength-label` | Small colored text label beside the bar |
| `.pw-req-icon` | Inline SVG icon wrapper per requirement item |
| `.btn-change-pw` | Outlined accent pill for "Change Password" in view mode |

### Updated Classes

| Class | Change |
|-------|--------|
| `.pw-requirements` | Add `display: grid; grid-template-columns: 1fr 1fr` |
| `.pw-requirements li` | Remove `::before` emoji pseudo-elements |
| `.success-hint` | Add `@keyframes fadeIn` animation on mount |

### Removed Classes

| Class | Reason |
|-------|--------|
| `.pw-info-icon` | ⓘ icon removed — requirements always visible |
| `.pw-label-row` | No longer needed without the ⓘ icon |

### Strength Bar Colors

```css
.pw-strength-block--weak   { background: #E53E3E; }
.pw-strength-block--fair   { background: #ED8936; }
.pw-strength-block--good   { background: #ECC94B; }
.pw-strength-block--strong { background: #1A9E6E; }
```

Dark mode: no overrides needed — these colors are visible on both light and dark panel backgrounds.

---

## State Changes

### Added State
```typescript
const [showCurrent, setShowCurrent] = useState(false);
const [showNew, setShowNew]         = useState(false);
const [showConfirm, setShowConfirm] = useState(false);
```

### Removed State
None — all existing state (`editing`, `currentPassword`, `newPassword`, `confirmPassword`, `saving`, `error`, `fieldErrors`, `success`) is retained.

### Reset Behaviour
The `reset()` function must also reset the three eye-toggle states back to `false`:
```typescript
setShowCurrent(false);
setShowNew(false);
setShowConfirm(false);
```
This runs on Cancel and after a successful save.

### Strength Calculation (derived, not state)
```typescript
const metCount = REQUIREMENTS.filter(r => r.test(newPassword)).length;
const strengthLevel = newPassword.length === 0 ? null
  : metCount === 1 ? "weak"
  : metCount === 2 ? "fair"
  : metCount === 3 ? "good"
  : "strong";
```

---

## Validation Logic (updated `onSubmit`)

Order of checks:
1. `currentPassword` not empty
2. `newPassword === currentPassword` → field error "New password must differ from your current one"
3. `newPassword` meets all 4 requirements
4. `confirmPassword === newPassword`

If any check fails → set field errors, return early. No API call.

---

## Files Changed

| File | Action |
|------|--------|
| `apps/web/src/components/ChangePasswordCard.tsx` | Modify — eye toggles, strength meter, same-password check, 2-col requirements, SVG icons |
| `apps/web/src/styles.css` | Modify — add new classes, update `.pw-requirements`, remove `.pw-info-icon` / `.pw-label-row` |

---

## Out of Scope

- Backend / API changes
- Modal or page-level navigation
- Password history (prevent reuse)
- Session invalidation on password change
- Admin resetting another user's password
- Forgot password / email reset flow
