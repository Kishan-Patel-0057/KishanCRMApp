import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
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

  afterEach(() => {
    cleanup();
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
    const input = screen.getByLabelText(/^current password$/i) as HTMLInputElement;
    expect(input.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: /show current password/i }));
    expect(input.type).toBe("text");
    fireEvent.click(screen.getByRole("button", { name: /hide current password/i }));
    expect(input.type).toBe("password");
  });

  it("toggling new password eye does not affect current password input", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    const currentInput = screen.getByLabelText(/^current password$/i) as HTMLInputElement;
    fireEvent.click(screen.getByRole("button", { name: /show new password/i }));
    expect(currentInput.type).toBe("password");
  });

  it("toggling confirm password eye does not affect other inputs", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    const currentInput = screen.getByLabelText(/^current password$/i) as HTMLInputElement;
    const newInput = screen.getByLabelText(/^new password$/i) as HTMLInputElement;
    const confirmInput = screen.getByLabelText(/^confirm password$/i) as HTMLInputElement;
    fireEvent.click(screen.getByRole("button", { name: /show confirm password/i }));
    expect(confirmInput.type).toBe("text");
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
    fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "A" } });
    expect(screen.getByText("Weak")).toBeTruthy();
  });

  it("strength bar shows Fair when 2 requirements are met", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "A1" → uppercase ✓, digit ✓ (length < 8, no special) = 2 met
    fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "A1" } });
    expect(screen.getByText("Fair")).toBeTruthy();
  });

  it("strength bar shows Good when 3 requirements are met", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "Abc12345" → length ✓, uppercase ✓, digit ✓ (no special) = 3 met
    fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "Abc12345" } });
    expect(screen.getByText("Good")).toBeTruthy();
  });

  it("strength bar shows Strong when all 4 requirements are met", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "Abc1234!" → length ✓, uppercase ✓, digit ✓, special ✓ = 4 met
    fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "Abc1234!" } });
    expect(screen.getByText("Strong")).toBeTruthy();
  });

  it("shows field error when new password matches current password", async () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    // "SamePass1!" meets all 4 requirements — ensures the same-password check fires before requirements check
    fireEvent.change(screen.getByLabelText(/^current password$/i), { target: { value: "SamePass1!" } });
    fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "SamePass1!" } });
    fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: "SamePass1!" } });
    fireEvent.click(screen.getByRole("button", { name: /save password/i }));
    await waitFor(() => {
      expect(screen.getByText("New password must differ from your current one")).toBeTruthy();
    });
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("Cancel button resets fields and returns to view mode", () => {
    render(<ChangePasswordCard />);
    enterEditMode();
    fireEvent.change(screen.getByLabelText(/^current password$/i), { target: { value: "typed" } });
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
    const input = screen.getByLabelText(/^current password$/i) as HTMLInputElement;
    expect(input.type).toBe("password");
  });

  it("shows success banner and collapses form after successful save", async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce({ message: "Password updated" });
    render(<ChangePasswordCard />);
    enterEditMode();
    fireEvent.change(screen.getByLabelText(/^current password$/i), { target: { value: "OldPass1!" } });
    fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "NewPass1!" } });
    fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: "NewPass1!" } });
    fireEvent.click(screen.getByRole("button", { name: /save password/i }));
    await waitFor(() => {
      expect(screen.getByText("Password updated successfully")).toBeTruthy();
    });
    expect(screen.queryByRole("button", { name: /save password/i })).toBeNull();
  });

  it("shows error banner when API call fails", async () => {
    vi.mocked(apiFetch).mockRejectedValueOnce(new Error("Current password is incorrect"));
    render(<ChangePasswordCard />);
    enterEditMode();
    fireEvent.change(screen.getByLabelText(/^current password$/i), { target: { value: "WrongPass1!" } });
    fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "NewPass1!" } });
    fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: "NewPass1!" } });
    fireEvent.click(screen.getByRole("button", { name: /save password/i }));
    await waitFor(() => {
      expect(screen.getByText("Current password is incorrect")).toBeTruthy();
    });
    expect(screen.getByRole("button", { name: /save password/i })).toBeTruthy();
  });
});
