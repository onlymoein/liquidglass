import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { Alert } from "../src";

const dialog = () => document.querySelector("dialog")!;

test("shows nothing until it's open", () => {
  render(<Alert title="Delete?" actions={[{ label: "Cancel", role: "cancel" }]} />);
  expect(screen.queryByText("Delete?")).toBeNull();
  expect(dialog().hasAttribute("open")).toBe(false);
});

test("runs the chosen action, then closes after animating out", () => {
  vi.useFakeTimers();
  const onSelect = vi.fn();
  const onOpenChange = vi.fn();
  render(
    <Alert
      defaultOpen
      onOpenChange={onOpenChange}
      title="Delete?"
      message="It can't be undone."
      actions={[{ label: "Cancel", role: "cancel" }, { label: "Delete", role: "destructive", onSelect }]}
    />,
  );
  expect(screen.getByText("It can't be undone.")).toBeTruthy();
  fireEvent.click(screen.getByText("Delete"));
  expect(onSelect).toHaveBeenCalledOnce();
  expect(onOpenChange).toHaveBeenCalledWith(false);
  expect(dialog().dataset.phase).toBe("leaving");
  act(() => {
    vi.advanceTimersByTime(200);
  });
  expect(dialog().dataset.phase).toBe("closed");
  vi.useRealTimers();
});

test("takes focus itself, so no button comes up ringed as it opens", () => {
  render(<Alert defaultOpen title="Delete?" actions={[{ label: "Cancel", role: "cancel" }]} />);
  expect(document.activeElement).toBe(dialog());
});

test("Escape runs the cancel action", () => {
  const onSelect = vi.fn();
  const onOpenChange = vi.fn();
  render(<Alert open onOpenChange={onOpenChange} title="Delete?" actions={[{ label: "Cancel", role: "cancel", onSelect }]} />);
  fireEvent(dialog(), new Event("cancel", { cancelable: true }));
  expect(onSelect).toHaveBeenCalledOnce();
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("marks a destructive action and stacks more than two", () => {
  render(<Alert open title="Delete?" actions={[{ label: "A" }, { label: "B", role: "destructive" }, { label: "C" }]} />);
  expect(screen.getByText("B").hasAttribute("data-destructive")).toBe(true);
  expect(document.querySelector(".lg-alert-actions")?.hasAttribute("data-stacked")).toBe(true);
});

test("tones its card from tokens fitted to iOS 27.2, which light and dark set differently", () => {
  render(<Alert open title="Delete?" actions={[{ label: "Cancel", role: "cancel" }]} />);
  const part = (name: string) => document.querySelector(`style[data-liquidglass="${name}"]`)!.textContent!;
  const card = part("alert").match(/\.lg-alert-card\s*\{([^}]*)\}/)![1]!;
  // The card's tone is its own whatever its height, and in dark mode it's the CSS filters rather than regular glass's curve.
  for (const name of ["contrast", "brightness", "saturate"]) {
    expect(card).toContain(`--lg-${name}: var(--lg-card-${name});`);
    expect(card).toContain(`--lg-${name}-small: var(--lg-card-${name});`);
  }
  expect(card).toContain("--lg-curve: var(--lg-tone);");
  // Light, then dark by the theme attribute, then dark by the system setting.
  const values = (name: string) => [...part("base").matchAll(new RegExp(`--lg-card-${name}:\\s*([\\d.]+);`, "g"))].map((match) => Number(match[1]));
  expect(values("contrast")).toEqual([0.315, 0.7, 0.7]);
  expect(values("brightness")).toEqual([1.59, 0.94, 0.94]);
  expect(values("saturate")).toEqual([2, 1.6, 1.6]);
});
