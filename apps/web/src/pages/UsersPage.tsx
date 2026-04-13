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
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = async () => {
    setError(null);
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

    setError(null);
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
    setError(null);
    setDeleting(true);
    try {
      await apiFetch(`/users/${deletingUser.id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
      setDeletingUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user");
      setDeletingUser(null);
    } finally {
      setDeleting(false);
    }
  };

  if (currentUser?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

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
          loading={deleting}
        />
      )}
    </div>
  );
}
