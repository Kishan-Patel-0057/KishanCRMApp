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
    if (!newPassword) {
      errors.newPassword = "New password is required";
    } else if (currentPassword && newPassword === currentPassword) {
      errors.newPassword = "New password must differ from your current one";
    } else {
      const unmet = REQUIREMENTS.filter((r) => !r.test(newPassword));
      if (unmet.length > 0) {
        errors.newPassword = "Password does not meet all requirements";
      }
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
      setSuccess(true);
      reset();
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
                {[1, 2, 3, 4].map((n) => (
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
