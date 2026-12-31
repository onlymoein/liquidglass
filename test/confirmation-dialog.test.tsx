import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { ConfirmationDialog } from "../src";

const trigger = () => screen.getByRole("button", { name: "Options" });
const card = () => screen.getByRole("dialog");

test("is a popover on its trigger that shows nothing until it's opened", () => {
  render(<ConfirmationDialog label="Options" title="Delete this shipment?" actions={[{ label: "Delete", role: "destructive" }]} />);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(trigger().getAttribute("aria-haspopup")).toBe("dialog");
  fireEvent.click(trigger());
  expect(card().getAttribute("aria-label")).toBe("Delete this shipment?");
  expect(card().className).toContain("lg-popover-card");
  expect(card().parentElement!.className).toContain("lg-confirm");
});

test("shows the title and message above a stack of actions, red for a destructive one", () => {
  render(
    <ConfirmationDialog
      label="Options"
      title="Delete this shipment?"
      message="This can't be undone."
      actions={[{ label: "Archive" }, { label: "Delete", role: "destructive" }]}
    />,
  );
  fireEvent.click(trigger());
  expect(screen.getByRole("heading", { name: "Delete this shipment?" }).className).toBe("lg-confirm-title");
  expect(screen.getByText("This can't be undone.").className).toBe("lg-confirm-message");
  const actions = [...card().querySelectorAll<HTMLElement>(".lg-confirm-action")];
  expect(actions.map((action) => action.textContent)).toEqual(["Archive", "Delete"]);
  expect(actions[0]!.hasAttribute("data-destructive")).toBe(false);
  expect(actions[1]!.hasAttribute("data-destructive")).toBe(true);
});

test("leaves out the text it hasn't been given", () => {
  render(<ConfirmationDialog label="Options" actions={[{ label: "Archive" }]} />);
  fireEvent.click(trigger());
  expect(card().querySelector(".lg-confirm-text")).toBeNull();
  expect(card().querySelector(".lg-confirm-actions")).toBeTruthy();
});

test("doesn't show a cancel action, as iOS doesn't", () => {
  render(<ConfirmationDialog label="Options" title="Sure?" actions={[{ label: "Delete" }, { label: "Cancel", role: "cancel" }]} />);
  fireEvent.click(trigger());
  expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
  expect(screen.getByRole("button", { name: "Delete" })).toBeTruthy();
});

test("runs the action chosen and closes, without calling it a cancel", () => {
  const onSelect = vi.fn();
  const onCancel = vi.fn();
  const onOpenChange = vi.fn();
  render(
    <ConfirmationDialog
      label="Options"
      title="Sure?"
      onOpenChange={onOpenChange}
      actions={[
        { label: "Delete", role: "destructive", onSelect },
        { label: "Cancel", role: "cancel", onSelect: onCancel },
      ]}
    />,
  );
  fireEvent.click(trigger());
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(onSelect).toHaveBeenCalledOnce();
  expect(onCancel).not.toHaveBeenCalled();
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  expect(card().dataset.phase).toBe("leaving");
});

test("Escape or a press outside is the cancel action, once", () => {
  const onCancel = vi.fn();
  render(
    <>
      <p>Elsewhere</p>
      <ConfirmationDialog label="Options" title="Sure?" actions={[{ label: "Delete" }, { label: "Cancel", role: "cancel", onSelect: onCancel }]} />
    </>,
  );
  fireEvent.click(trigger());
  fireEvent.keyDown(screen.getByRole("button", { name: "Delete" }), { key: "Escape" });
  expect(onCancel).toHaveBeenCalledOnce();

  fireEvent.click(trigger());
  fireEvent.pointerDown(screen.getByText("Elsewhere"));
  expect(onCancel).toHaveBeenCalledTimes(2);
});

test("can be opened and closed from outside, and is asked before it closes", () => {
  const onOpenChange = vi.fn();
  const { rerender } = render(<ConfirmationDialog label="Options" title="Sure?" open={false} onOpenChange={onOpenChange} actions={[{ label: "Delete" }]} />);
  fireEvent.click(trigger());
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
  expect(screen.queryByRole("dialog")).toBeNull();
  rerender(<ConfirmationDialog label="Options" title="Sure?" open onOpenChange={onOpenChange} actions={[{ label: "Delete" }]} />);
  expect(card()).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  // Still open until its owner agrees.
  expect(card().dataset.phase).toBe("open");
});

test("is named by what it's given: its own name, then the title, then the trigger's label", () => {
  const { unmount } = render(<ConfirmationDialog label="Options" title="Delete?" aria-label="Shipment" defaultOpen actions={[{ label: "Delete" }]} />);
  expect(screen.getByRole("dialog", { name: "Shipment" })).toBeTruthy();
  unmount();
  const second = render(<ConfirmationDialog label="Options" title="Delete?" defaultOpen actions={[{ label: "Delete" }]} />);
  expect(screen.getByRole("dialog", { name: "Delete?" })).toBeTruthy();
  second.unmount();
  render(<ConfirmationDialog label="Options" title={<b>Delete?</b>} defaultOpen actions={[{ label: "Delete" }]} />);
  expect(screen.getByRole("dialog", { name: "Options" })).toBeTruthy();
});

test("brings its own stylesheet part, after the popover's", () => {
  render(<ConfirmationDialog label="Options" actions={[{ label: "Archive" }]} />);
  const names = [...document.head.querySelectorAll<HTMLStyleElement>("style[data-liquidglass]")].map((style) => style.dataset.liquidglass);
  expect(names).toContain("confirmation-dialog");
  expect(names.indexOf("popover")).toBeLessThan(names.indexOf("confirmation-dialog"));
});

test("a disabled action can't be chosen", () => {
  const onSelect = vi.fn();
  render(<ConfirmationDialog label="Options" title="Sure?" actions={[{ label: "Delete", disabled: true, onSelect }, { label: "Archive" }]} />);
  fireEvent.click(trigger());
  const action = screen.getByRole<HTMLButtonElement>("button", { name: "Delete" });
  expect(action.disabled).toBe(true);
  fireEvent.click(action);
  expect(onSelect).not.toHaveBeenCalled();
  expect(card()).toBeTruthy();
});

test("a disabled cancel action doesn't run, but the dialog still closes: nothing in it says that it can't", () => {
  const onSelect = vi.fn();
  const onOpenChange = vi.fn();
  render(<ConfirmationDialog label="Options" title="Sure?" onOpenChange={onOpenChange} actions={[{ label: "Delete" }, { label: "Cancel", role: "cancel", disabled: true, onSelect }]} />);
  fireEvent.click(trigger());
  fireEvent.keyDown(card(), { key: "Escape" });
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  expect(onSelect).not.toHaveBeenCalled();
});
