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

test("spaces wrapped lines as iOS 27 does without changing a one-line card", () => {
  render(<Alert open title="Delete?" message="It can't be undone." actions={[{ label: "Cancel", role: "cancel" }]} />);
  const css = document.querySelector('style[data-liquidglass="alert"]')!.textContent!;
  const rule = (selector: string) => css.match(new RegExp(`${selector.replace(".", "\\.")}\\s*\\{([^}]*)\\}`))![1]!;
  const lengths = (selector: string, property: string) =>
    rule(selector).match(new RegExp(`${property}:\\s*([^;]+);`))![1]!.split(" ").map((value) => parseFloat(value));
  const [top = 0, , bottom = 0] = lengths(".lg-alert-text", "padding");
  const [titleLine = 0] = lengths(".lg-alert-title", "line-height");
  const [gap = 0] = lengths(".lg-alert-message", "margin");
  const [messageLine = 0] = lengths(".lg-alert-message", "line-height");
  // Wrapped title lines are 24 points apart and message lines 22, measured on an iOS 27.2 alert.
  expect(titleLine).toBe(24);
  expect(messageLine).toBe(22);
  // One line of each still makes the card 92 points tall above the buttons.
  expect(top + titleLine + gap + messageLine + bottom).toBe(92);
});
