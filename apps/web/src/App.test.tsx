import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App.js";
import { AuthProvider } from "./features/auth/AuthContext.js";
import { UiConfigProvider } from "./features/config/UiConfigContext.js";

const mockUiConfig = {
  brandName: "CRMApp",
  brandTagline: "Sales workspace",
  navigation: [{ to: "/", label: "Dashboard" }],
  entities: {},
  settingsSections: [],
  demoCredentials: [
    {
      label: "Admin",
      email: "admin@crmapp.local",
      password: "Admin@123",
    },
  ],
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockUiConfig,
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("App routing", () => {
  it("renders the login page when route is /login", async () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <UiConfigProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </UiConfigProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/Run the sales floor/i)).toBeTruthy();
  });
});
