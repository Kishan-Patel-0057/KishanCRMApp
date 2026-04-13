import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext.js";
import { useUiConfig } from "../features/config/UiConfigContext.js";
import { useTheme } from "../features/theme/ThemeContext.js";

const NAV_ICONS: Record<string, JSX.Element> = {
  "/": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  "/leads": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  "/contacts": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  "/companies": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  "/deals": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  "/tasks": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  "/notes": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
  "/reports": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  "/settings": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  "/users": <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
};

export function AppShell() {
  const { user, logout } = useAuth();
  const { config } = useUiConfig();
  const { theme, toggleTheme } = useTheme();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarOpen = !sidebarCollapsed || hovered;

  return (
    <div className={`app-shell ${sidebarCollapsed && !hovered ? "app-shell--collapsed" : ""}`}>
      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}
      <aside
        className={`sidebar ${mobileOpen ? "sidebar--mobile-open" : ""}`}
        onMouseEnter={() => sidebarCollapsed && setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="brand">
          <img
            src="/logo.png"
            alt="logo"
            className="brand-logo"
            onClick={() => sidebarCollapsed && setSidebarCollapsed(false)}
            style={{ cursor: sidebarOpen ? "default" : "pointer" }}
            title={sidebarOpen ? undefined : "Open sidebar"}
          />
          {sidebarOpen && (
            <>
              <div style={{ flex: 1 }}>
                <strong>{config?.brandName ?? "CRM App"}</strong>
                {config?.brandTagline ? <small>{config.brandTagline}</small> : null}
              </div>
              <button className="sidebar-collapse-btn" onClick={() => { setSidebarCollapsed(true); setHovered(false); }} title="Collapse sidebar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            </>
          )}
        </div>
        <nav>
          {(config?.navigation ?? []).filter(item => item.to !== "/settings").map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"} title={!sidebarOpen ? item.label : undefined} onClick={() => setMobileOpen(false)}>
              <span className="nav-icon">{NAV_ICONS[item.to]}</span>
              {sidebarOpen && item.label}
            </NavLink>
          ))}
          {user?.role === "admin" && (
            <NavLink to="/users" title={!sidebarOpen ? "Users" : undefined} onClick={() => setMobileOpen(false)}>
              <span className="nav-icon">{NAV_ICONS["/users"]}</span>
              {sidebarOpen && "Users"}
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          {sidebarOpen && <div className="sidebar-divider" />}
          <NavLink to="/settings" title={!sidebarOpen ? "Settings" : undefined} onClick={() => setMobileOpen(false)}>
            <span className="nav-icon">{NAV_ICONS["/settings"]}</span>
            {sidebarOpen && "Settings"}
          </NavLink>
        </div>
      </aside>
      <main className="main-layout">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button className="mobile-menu-btn" onClick={() => setMobileOpen(true)} type="button" title="Open menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <div>
              <strong>{user?.fullName}</strong>
              <span>{user?.role.replace("_", " ")}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <div className="theme-switch" onClick={toggleTheme} role="button" title="Toggle theme">
              <span className={theme === "light" ? "theme-switch__icon" : "theme-switch__icon theme-switch__icon--dim"}>☀️</span>
              <div className={`theme-switch__track ${theme === "dark" ? "theme-switch__track--on" : ""}`}>
                <div className="theme-switch__thumb" />
              </div>
              <span className={theme === "dark" ? "theme-switch__icon" : "theme-switch__icon theme-switch__icon--dim"}>🌙</span>
            </div>
            <button className="signout-button" onClick={logout} type="button">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign out
            </button>
          </div>
        </header>
        <section className="content-panel">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
