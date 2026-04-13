import { useState } from "react";
import type { FormEvent } from "react";
import type { Role, User } from "@crmapp/shared";

interface UserFormData {
  fullName: string;
  email: string;
  password: string;
  role: Role;
  isActive: boolean;
}

interface UserModalProps {
  mode: "create" | "edit";
  initial?: User;
  onSave: (data: UserFormData) => Promise<void>;
  onClose: () => void;
}

export function UserModal({ mode, initial, onSave, onClose }: UserModalProps) {
  const [fullName, setFullName] = useState(initial?.fullName ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(initial?.role ?? "sales_rep");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const errors: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) errors.fullName = "Full name must be at least 2 characters";
    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address";
    }
    if (mode === "create" && password.length < 8) errors.password = "Password must be at least 8 characters";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    try {
      await onSave({ fullName, email, password, role, isActive });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{mode === "create" ? "Create New User" : "Edit User"}</h2>
        {error ? <div className="error-banner" style={{ marginBottom: "1rem" }}>{error}</div> : null}
        <form onSubmit={onSubmit}>
          <label>
            Full Name
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="off"
            />
            {fieldErrors.fullName ? <span className="field-error">{fieldErrors.fullName}</span> : null}
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
            />
            {fieldErrors.email ? <span className="field-error">{fieldErrors.email}</span> : null}
          </label>
          {mode === "create" && (
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
              {fieldErrors.password ? <span className="field-error">{fieldErrors.password}</span> : null}
            </label>
          )}
          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              <option value="admin">Admin</option>
              <option value="sales_rep">Sales Rep</option>
            </select>
          </label>
          {mode === "edit" && (
            <div className="modal-active-status">
              <span className="modal-active-status__label">Active Status</span>
              <div
                className={`deactivate-toggle ${isActive ? "deactivate-toggle--on" : ""}`}
                onClick={() => setIsActive((prev) => !prev)}
                onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setIsActive((prev) => !prev); } }}
                role="switch"
                aria-checked={isActive}
                tabIndex={0}
                title={isActive ? "Click to deactivate" : "Click to activate"}
              >
                <div className="deactivate-toggle__thumb" />
              </div>
            </div>
          )}
          <div className="modal__actions">
            <button type="button" className="ghost-button" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : mode === "create" ? "Create" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
