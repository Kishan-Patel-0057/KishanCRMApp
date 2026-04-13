# User Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an admin-only `/users` page with full CRUD — list users, create, edit, deactivate toggle, and hard delete — backed by new PUT/DELETE API endpoints.

**Architecture:** New API endpoints are added to the existing `userRoutes.ts` and `userRepository.ts`. A new `updateUserSchema` is added to the shared package. Four new frontend components (`ConfirmModal`, `UserModal`, `UsersTable`, `UsersPage`) are composed together; the `/users` route and admin-only sidebar link are wired into the existing `App.tsx` and `AppShell.tsx`.

**Tech Stack:** Express 4 + TypeScript (API), React 18 + Vite (web), Zod (validation), `@crmapp/shared` (shared types/schemas), `apiFetch` utility, CSS custom properties for theming.

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Modify | `packages/shared/src/schemas.ts` | Add `updateUserSchema` |
| Modify | `apps/api/src/repositories/userRepository.ts` | Add `updateUser`, `deleteUser` |
| Modify | `apps/api/src/routes/userRoutes.ts` | Add `PUT /:id` and `DELETE /:id` endpoints |
| Modify | `apps/web/src/styles.css` | Modal overlay, deactivate toggle, role/status badges, action buttons |
| Create | `apps/web/src/components/ConfirmModal.tsx` | Delete confirmation modal |
| Create | `apps/web/src/components/UserModal.tsx` | Shared create/edit modal |
| Create | `apps/web/src/components/UsersTable.tsx` | Users table with Manage column |
| Create | `apps/web/src/pages/UsersPage.tsx` | Page — fetches users, owns all modal state |
| Modify | `apps/web/src/App.tsx` | Add `/users` route |
| Modify | `apps/web/src/layouts/AppShell.tsx` | Add admin-only Users nav link + icon |

---

## Task 1: Add updateUserSchema to shared package

**Files:**
- Modify: `packages/shared/src/schemas.ts`

- [ ] **Step 1: Add updateUserSchema after createUserSchema**

In `packages/shared/src/schemas.ts`, add after line 20 (`export const createUserSchema = ...`):

```typescript
export const updateUserSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  role: roleSchema,
  isActive: z.boolean(),
});
```

- [ ] **Step 2: Rebuild the shared package**

```bash
cd /d/CRM/CRMApp && npm run build --workspace @crmapp/shared
```

Expected: `> @crmapp/shared@... build` completes with no errors.

- [ ] **Step 3: Commit**

```bash
cd /d/CRM/CRMApp && git add packages/shared/src/schemas.ts && git commit -m "feat(shared): add updateUserSchema"
```

---

## Task 2: Add updateUser and deleteUser to userRepository

**Files:**
- Modify: `apps/api/src/repositories/userRepository.ts`

- [ ] **Step 1: Add updateUser and deleteUser methods**

In `apps/api/src/repositories/userRepository.ts`, add two methods after `createUser`:

```typescript
  async updateUser(id: string, input: { fullName: string; email: string; role: UserRow["role"]; isActive: boolean }) {
    const result = await query<Omit<UserRow, "passwordHash">>(
      `UPDATE users
       SET full_name = $1, email = $2, role = $3, is_active = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING id, full_name AS "fullName", email, role, is_active AS "isActive",
                 created_at AS "createdAt", updated_at AS "updatedAt"`,
      [input.fullName, input.email, input.role, input.isActive, id],
    );
    return result.rows[0] ?? null;
  },

  async deleteUser(id: string) {
    await query(`DELETE FROM users WHERE id = $1`, [id]);
  },
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
cd /d/CRM/CRMApp && npx tsc --noEmit --project apps/api/tsconfig.json
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/api/src/repositories/userRepository.ts && git commit -m "feat(api): add updateUser and deleteUser repository methods"
```

---

## Task 3: Add PUT and DELETE endpoints to userRoutes

**Files:**
- Modify: `apps/api/src/routes/userRoutes.ts`

- [ ] **Step 1: Import updateUserSchema**

Replace the existing import line in `apps/api/src/routes/userRoutes.ts`:

```typescript
import { createUserSchema, updateUserSchema } from "@crmapp/shared";
```

- [ ] **Step 2: Add PUT /:id endpoint**

After the existing `userRouter.post(...)` block, add:

```typescript
userRouter.put("/:id", isAdmin, validateBody(updateUserSchema), asyncHandler(async (request, response) => {
  if (request.auth!.sub === request.params.id) {
    return response.status(403).json({ message: "You cannot edit your own account" });
  }

  const existingUser = await userRepository.findByEmail(request.body.email);
  if (existingUser && existingUser.id !== request.params.id) {
    return response.status(409).json({ message: "A user with this email already exists" });
  }

  const user = await userRepository.updateUser(request.params.id, {
    fullName: request.body.fullName,
    email: request.body.email,
    role: request.body.role,
    isActive: request.body.isActive,
  });

  if (!user) {
    return response.status(404).json({ message: "User not found" });
  }

  return response.json({ message: "User updated", data: user });
}));
```

- [ ] **Step 3: Add DELETE /:id endpoint**

After the PUT endpoint, add:

```typescript
userRouter.delete("/:id", isAdmin, asyncHandler(async (request, response) => {
  if (request.auth!.sub === request.params.id) {
    return response.status(403).json({ message: "You cannot delete your own account" });
  }

  await userRepository.deleteUser(request.params.id);
  return response.json({ message: "User deleted" });
}));
```

- [ ] **Step 4: Verify TypeScript compiles**

```bash
cd /d/CRM/CRMApp && npx tsc --noEmit --project apps/api/tsconfig.json
```

Expected: No errors.

- [ ] **Step 5: Manual API test (requires running server)**

Start dev server if not running: `npm run dev` from `/d/CRM/CRMApp`

Test PUT — update a user (replace TOKEN and USER_ID with real values):
```bash
curl -s -X PUT http://localhost:4000/api/users/USER_ID \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@crmapp.local","role":"sales_rep","isActive":true}' | jq .
```
Expected: `{"message":"User updated","data":{...}}`

Test DELETE:
```bash
curl -s -X DELETE http://localhost:4000/api/users/USER_ID \
  -H "Authorization: Bearer TOKEN" | jq .
```
Expected: `{"message":"User deleted"}`

- [ ] **Step 6: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/api/src/routes/userRoutes.ts && git commit -m "feat(api): add PUT and DELETE endpoints to userRoutes"
```

---

## Task 4: Add CSS for modals, toggle, badges, and action buttons

**Files:**
- Modify: `apps/web/src/styles.css`

- [ ] **Step 1: Append the following CSS block to the end of styles.css**

```css
/* ── Modal overlay ── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(26, 23, 38, 0.55);
  display: grid;
  place-items: center;
  z-index: 200;
  padding: 1rem;
}

.modal {
  background: var(--panel-strong);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 1.75rem;
  width: min(440px, 100%);
  box-shadow: var(--shadow);
}

.modal h2 {
  font-size: 1rem;
  margin: 0 0 1.25rem;
  color: var(--text);
}

.modal__actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-top: 1.25rem;
}

.confirm-modal {
  text-align: center;
  max-width: 340px;
}

.confirm-modal__icon {
  font-size: 1.75rem;
  margin-bottom: 0.75rem;
}

.confirm-modal p {
  color: var(--muted);
  font-size: 0.88rem;
  margin: 0.4rem 0;
}

/* ── Small action buttons (table row) ── */
.btn-edit {
  background: transparent;
  color: var(--accent);
  border: 1px solid var(--accent);
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
  white-space: nowrap;
}

.btn-edit:hover:not(:disabled) {
  background: var(--accent-soft);
  opacity: 1;
}

.btn-delete {
  background: transparent;
  color: var(--danger);
  border: 1px solid var(--danger);
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
}

.btn-delete:hover:not(:disabled) {
  background: var(--danger);
  color: white;
  opacity: 1;
}

.btn-delete:disabled,
.btn-edit:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* ── Danger confirm button (modal) ── */
.btn-danger-confirm {
  background: var(--danger);
  color: white;
  border: none;
  border-radius: 999px;
  padding: 0.55rem 1.4rem;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s;
}

.btn-danger-confirm:hover:not(:disabled) {
  opacity: 0.88;
}

.btn-danger-confirm:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ── Deactivate toggle ── */
.deactivate-toggle {
  position: relative;
  width: 34px;
  height: 20px;
  flex-shrink: 0;
  cursor: pointer;
  border-radius: 999px;
  background: #E2DFF0;
  transition: background 0.25s;
}

.deactivate-toggle--on {
  background: linear-gradient(135deg, #3B7EC8, #7B3EA0);
}

.deactivate-toggle__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 14px;
  height: 14px;
  background: white;
  border-radius: 50%;
  transition: transform 0.25s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
}

.deactivate-toggle--on .deactivate-toggle__thumb {
  transform: translateX(14px);
}

.deactivate-toggle--disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* ── Role badge ── */
.role-badge {
  font-size: 0.75rem;
  font-weight: 600;
}

.role-badge--admin {
  background: linear-gradient(135deg, #F07220, #3B7EC8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.role-badge--sales-rep {
  color: var(--accent);
}

/* ── Status badge ── */
.status-badge {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
}

.status-badge--active {
  background: #E8F8F0;
  color: #1A9E6E;
}

.status-badge--inactive {
  background: #FEF3E8;
  color: #F07220;
}

/* ── Manage column (flex row) ── */
.manage-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* ── Field-level form error ── */
.field-error {
  display: block;
  font-size: 0.78rem;
  color: var(--danger);
  margin-top: 3px;
}

/* ── Add User button (pill, blue gradient) ── */
.btn-add-user {
  background: linear-gradient(135deg, #3B7EC8, #2A5F99);
  color: white;
  border: none;
  border-radius: 999px;
  padding: 0.5rem 1.2rem;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.15s;
}

.btn-add-user:hover {
  opacity: 0.88;
}
```

- [ ] **Step 2: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/styles.css && git commit -m "feat(web): add CSS for user management modals, toggle, badges, and buttons"
```

---

## Task 5: Create ConfirmModal component

**Files:**
- Create: `apps/web/src/components/ConfirmModal.tsx`

- [ ] **Step 1: Create the file**

```tsx
interface ConfirmModalProps {
  userName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export function ConfirmModal({ userName, onConfirm, onCancel, loading }: ConfirmModalProps) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-modal__icon">⚠️</div>
        <h2>Delete {userName}?</h2>
        <p>This cannot be undone. Records owned by this user will be unassigned.</p>
        <div className="modal__actions" style={{ justifyContent: "center" }}>
          <button type="button" className="ghost-button" style={{ borderRadius: "999px", padding: "0.55rem 1.2rem", fontSize: "0.88rem" }} onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="btn-danger-confirm" onClick={onConfirm} disabled={loading}>
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/components/ConfirmModal.tsx && git commit -m "feat(web): add ConfirmModal component"
```

---

## Task 6: Create UserModal component

**Files:**
- Create: `apps/web/src/components/UserModal.tsx`

- [ ] **Step 1: Create the file**

```tsx
import { useState } from "react";
import type { FormEvent } from "react";
import type { User } from "@crmapp/shared";

interface UserFormData {
  fullName: string;
  email: string;
  password: string;
  role: "admin" | "sales_rep";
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
  const [role, setRole] = useState<"admin" | "sales_rep">(initial?.role ?? "sales_rep");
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
    if (!email.trim()) errors.email = "Email is required";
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
            <select value={role} onChange={(e) => setRole(e.target.value as "admin" | "sales_rep")}>
              <option value="admin">Admin</option>
              <option value="sales_rep">Sales Rep</option>
            </select>
          </label>
          {mode === "edit" && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0.25rem 0 0.5rem" }}>
              <span style={{ color: "var(--muted)", fontSize: "0.9rem" }}>Active Status</span>
              <div
                className={`deactivate-toggle ${isActive ? "deactivate-toggle--on" : ""}`}
                onClick={() => setIsActive((prev) => !prev)}
                role="switch"
                aria-checked={isActive}
                title={isActive ? "Click to deactivate" : "Click to activate"}
              >
                <div className="deactivate-toggle__thumb" />
              </div>
            </div>
          )}
          <div className="modal__actions">
            <button type="button" className="ghost-button" style={{ borderRadius: "999px", padding: "0.55rem 1.2rem", fontSize: "0.88rem" }} onClick={onClose} disabled={saving}>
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
```

- [ ] **Step 2: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/components/UserModal.tsx && git commit -m "feat(web): add UserModal component for create and edit"
```

---

## Task 7: Create UsersTable component

**Files:**
- Create: `apps/web/src/components/UsersTable.tsx`

- [ ] **Step 1: Create the file**

```tsx
import type { User } from "@crmapp/shared";

interface UsersTableProps {
  users: User[];
  currentUserId: string;
  onToggleActive: (userId: string, isActive: boolean) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export function UsersTable({ users, currentUserId, onToggleActive, onEdit, onDelete }: UsersTableProps) {
  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            <th>Full Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Manage</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const isOwnRow = user.id === currentUserId;
            return (
              <tr key={user.id} className={!user.isActive ? "inactive" : undefined} style={{ opacity: user.isActive ? 1 : 0.7 }}>
                <td style={{ fontWeight: 600 }}>{user.fullName}</td>
                <td style={{ color: "var(--muted)" }}>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role === "admin" ? "role-badge--admin" : "role-badge--sales-rep"}`}>
                    {user.role === "admin" ? "Admin" : "Sales Rep"}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${user.isActive ? "status-badge--active" : "status-badge--inactive"}`}>
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <div
                    className="manage-cell"
                    title={isOwnRow ? "You cannot manage your own account" : undefined}
                  >
                    <div
                      className={`deactivate-toggle ${user.isActive ? "deactivate-toggle--on" : ""} ${isOwnRow ? "deactivate-toggle--disabled" : ""}`}
                      onClick={isOwnRow ? undefined : () => onToggleActive(user.id, !user.isActive)}
                      role="switch"
                      aria-checked={user.isActive}
                      title={isOwnRow ? undefined : user.isActive ? "Deactivate" : "Activate"}
                    >
                      <div className="deactivate-toggle__thumb" />
                    </div>
                    <button
                      type="button"
                      className="btn-edit"
                      disabled={isOwnRow}
                      onClick={() => onEdit(user)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-delete"
                      disabled={isOwnRow}
                      onClick={() => onDelete(user)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/components/UsersTable.tsx && git commit -m "feat(web): add UsersTable component with Manage column"
```

---

## Task 8: Create UsersPage

**Files:**
- Create: `apps/web/src/pages/UsersPage.tsx`

- [ ] **Step 1: Create the file**

```tsx
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import type { User } from "@crmapp/shared";
import { useAuth } from "../features/auth/AuthContext.js";
import { apiFetch } from "../lib/api.js";
import { SectionHeader } from "../components/SectionHeader.js";
import { UsersTable } from "../components/UsersTable.js";
import { UserModal } from "../components/UserModal.js";
import { ConfirmModal } from "../components/ConfirmModal.js";

export function UsersPage() {
  const { user: currentUser } = useAuth();

  if (currentUser?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const loadUsers = async () => {
    try {
      const result = await apiFetch<{ data: User[] }>("/users");
      setUsers(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const handleToggleActive = async (userId: string, isActive: boolean) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;

    try {
      await apiFetch(`/users/${userId}`, {
        method: "PUT",
        body: JSON.stringify({
          fullName: target.fullName,
          email: target.email,
          role: target.role,
          isActive,
        }),
      });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, isActive } : u)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user");
    }
  };

  const handleSave = async (data: { fullName: string; email: string; password: string; role: "admin" | "sales_rep"; isActive: boolean }) => {
    if (modalMode === "create") {
      const result = await apiFetch<{ message: string; data: User }>("/users", {
        method: "POST",
        body: JSON.stringify({ ...data, isActive: true }),
      });
      setUsers((prev) => [result.data, ...prev]);
    } else if (modalMode === "edit" && selectedUser) {
      const result = await apiFetch<{ message: string; data: User }>(`/users/${selectedUser.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      setUsers((prev) => prev.map((u) => (u.id === selectedUser.id ? result.data : u)));
    }
    setModalMode(null);
    setSelectedUser(null);
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    try {
      await apiFetch(`/users/${deletingUser.id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
      setDeletingUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user");
      setDeletingUser(null);
    }
  };

  return (
    <div className="page-stack">
      <SectionHeader
        title="User Management"
        description="Manage team members, roles and access"
        action={
          <button type="button" className="btn-add-user" onClick={() => { setSelectedUser(null); setModalMode("create"); }}>
            + Add User
          </button>
        }
      />

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <div style={{ color: "var(--muted)", padding: "2rem 0" }}>Loading users...</div>
      ) : (
        <div className="panel">
          <UsersTable
            users={users}
            currentUserId={currentUser!.id}
            onToggleActive={handleToggleActive}
            onEdit={(user) => { setSelectedUser(user); setModalMode("edit"); }}
            onDelete={(user) => setDeletingUser(user)}
          />
        </div>
      )}

      {modalMode !== null && (
        <UserModal
          mode={modalMode}
          initial={selectedUser ?? undefined}
          onSave={handleSave}
          onClose={() => { setModalMode(null); setSelectedUser(null); }}
        />
      )}

      {deletingUser && (
        <ConfirmModal
          userName={deletingUser.fullName}
          onConfirm={handleDelete}
          onCancel={() => setDeletingUser(null)}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/pages/UsersPage.tsx && git commit -m "feat(web): add UsersPage with full CRUD state management"
```

---

## Task 9: Wire up route and sidebar nav

**Files:**
- Modify: `apps/web/src/App.tsx`
- Modify: `apps/web/src/layouts/AppShell.tsx`

- [ ] **Step 1: Add /users route to App.tsx**

In `apps/web/src/App.tsx`, add the import after the existing page imports:

```tsx
import { UsersPage } from "./pages/UsersPage.js";
```

Inside the `<Route path="/" ...>` block, add after the settings route:

```tsx
<Route path="users" element={<UsersPage />} />
```

- [ ] **Step 2: Add Users icon and nav link to AppShell.tsx**

In `apps/web/src/layouts/AppShell.tsx`, add the Users icon to the `NAV_ICONS` map (after the `/settings` entry):

```tsx
  "/users": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
```

In the `<nav>` block, after the `.filter(...).map(...)` loop and before the closing `</nav>`, add the admin-only Users link:

```tsx
          {user?.role === "admin" && (
            <NavLink to="/users" title={!sidebarOpen ? "Users" : undefined} onClick={() => setMobileOpen(false)}>
              <span className="nav-icon">{NAV_ICONS["/users"]}</span>
              {sidebarOpen && "Users"}
            </NavLink>
          )}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
cd /d/CRM/CRMApp && npx tsc --noEmit --project apps/web/tsconfig.json
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
cd /d/CRM/CRMApp && git add apps/web/src/App.tsx apps/web/src/layouts/AppShell.tsx && git commit -m "feat(web): wire /users route and admin-only sidebar nav link"
```

---

## Task 10: End-to-end verification

- [ ] **Step 1: Start the dev server**

```bash
cd /d/CRM/CRMApp && npm run dev
```

- [ ] **Step 2: Sign in as Admin and verify**

1. Go to `http://localhost:5173/login` and sign in as `admin@crmapp.local` / `Admin@123`
2. Sidebar should show a **Users** link — click it
3. `/users` page loads with the users table showing all users
4. Click **+ Add User** — modal opens with Full Name, Email, Password, Role fields
5. Create a new user (e.g. `Test User`, `test@crmapp.local`, `Test@1234`, Sales Rep) — table refreshes with new row
6. Click **Edit** on the new user — modal pre-fills with their data, has Active Status toggle
7. Change Full Name and click Save — row updates in table
8. Toggle the Deactivate switch on the new user — row dims to 70% opacity, status badge changes to Inactive
9. Click **Delete** on the new user — confirm modal shows their name
10. Click Delete — user is removed from the table
11. Verify own row (the admin) has Manage controls disabled with muted appearance

- [ ] **Step 3: Sign in as Sales Rep and verify redirect**

1. Sign out, sign in as `rep@crmapp.local` / `Rep@1234`
2. Sidebar should NOT show a Users link
3. Navigate directly to `http://localhost:5173/users` — should redirect to `/`
