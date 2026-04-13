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
              <tr key={user.id} className={!user.isActive ? "users-table-row--inactive" : undefined}>
                <td className="users-table__name">{user.fullName}</td>
                <td className="users-table__email">{user.email}</td>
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
                      onKeyDown={isOwnRow ? undefined : (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); onToggleActive(user.id, !user.isActive); } }}
                      role="switch"
                      aria-checked={user.isActive}
                      aria-disabled={isOwnRow}
                      tabIndex={isOwnRow ? -1 : 0}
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
