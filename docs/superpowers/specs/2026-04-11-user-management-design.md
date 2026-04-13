# User Management — Design Spec
**Date:** 2026-04-11  
**Status:** Approved

---

## Overview

A dedicated `/users` page accessible only to admins for managing CRM team members. Supports full CRUD: list, create, edit, deactivate (toggle), and hard delete.

---

## Scope

- New `/users` route and sidebar nav item (admin-only)
- Users table with Full Name, Email, Role, Status, Manage columns
- Modal for Create and Edit
- Inline deactivate/activate toggle in the table row
- Delete confirmation modal
- API: add PUT (edit) and DELETE endpoints to `userRoutes.ts`

---

## Page: `/users`

### Access Control
- Sidebar link visible only to users with `role === "admin"`
- API endpoints protected with `isAdmin` middleware
- Non-admins navigating directly to `/users` are redirected to `/`

### Layout
- `SectionHeader` with title "User Management" and description
- "+ Add User" button (top right) opens Create modal
- Full-width `UsersTable` component

### Users Table Columns
| Column | Notes |
|---|---|
| Full Name | Plain text |
| Email | Display only — user's CRM App login email |
| Role | Gradient badge for admin, soft blue for sales_rep |
| Status | Green "Active" / Orange "Inactive" pill badge |
| Manage | Deactivate toggle + Edit button + Delete button |

- Inactive rows rendered at 70% opacity
- Cannot deactivate or delete yourself (logged-in user's own row — Manage controls disabled with tooltip)

---

## Modals

### Create User Modal
Fields: Full Name, Email (`type="email"`), Password, Role (select: Admin / Sales Rep)  
- `isActive` defaults to `true`
- On success: closes modal, refreshes table, shows success message
- On duplicate email: shows inline error "A user with this email already exists"

### Edit User Modal
Fields: Full Name, Email (`type="email"`), Role (select)  
- No password field (password changes out of scope)
- Active status shown as a toggle inside the modal
- Pre-filled with current user data
- On success: closes modal, refreshes table

### Delete Confirmation Modal
- Shows user's full name in the message
- Warning: "This cannot be undone. Records owned by this user will be unassigned."
- Two buttons: Cancel + Delete (red)

---

## Deactivate Toggle
- Inline slide switch in the Manage column
- Blue/gradient = active, grey = inactive
- Clicking instantly calls `PUT /api/users/:id` with `{ isActive: !current }`
- No confirmation dialog — reversible action
- Disabled on own row

---

## API Changes

### Existing
- `GET /api/users` — list all users (already exists)
- `POST /api/users` — create user (already exists, admin only)

### New
- `PUT /api/users/:id` — update user (fullName, email, role, isActive) — admin only
- `DELETE /api/users/:id` — hard delete user — admin only
- Both protected by `isAdmin` middleware
- Cannot delete/edit yourself via API (return 403)

### Repository additions (`userRepository.ts`)
- `updateUser(id, input)` — updates full_name, email, role, is_active
- `deleteUser(id)` — hard deletes the row

---

## Frontend Files

| File | Description |
|---|---|
| `apps/web/src/pages/UsersPage.tsx` | Page component — fetches users, owns modal state |
| `apps/web/src/components/UsersTable.tsx` | Table with Manage column |
| `apps/web/src/components/UserModal.tsx` | Shared modal for create and edit |
| `apps/web/src/components/ConfirmModal.tsx` | Reusable delete confirmation modal |

---

## UI Details

- Column header renamed from "Actions" to **"Manage"**
- Role badge: Admin = orange→blue gradient text, Sales Rep = soft blue
- Status badge: Active = green pill, Inactive = orange pill
- Delete button: red outlined, fills red on hover (matches existing `signout-button` pattern)
- Edit button: soft blue outlined
- Toggle: reuses existing `theme-switch` CSS pattern adapted for this use

---

## Error Handling
- API errors shown as an `error-banner` above the table
- Modal form errors shown inline below the relevant field
- 401 handled globally by `apiFetch` (auto-redirect to login)
- 403 on self-edit/delete shown as error banner

---

## Out of Scope
- Password reset / change password
- Audit log of user changes
- Bulk actions
- Pagination (assumed < 50 users for now)
