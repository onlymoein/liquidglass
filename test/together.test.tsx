import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { ActionSheet, ConfirmationDialog, ContextMenu, Menu } from "../src";
import { fitTone } from "../src/internal/refraction";
import access from "../src/styles/access.css?inline";
import progress from "../src/styles/progress.css?inline";

// Where one component's change meets another's.

afterEach(() => vi.unstubAllGlobals());

test("a right-click menu with a choice leaves the gutter its checkmarks sit in", () => {
  render(
    <ContextMenu aria-label="Sort" items={[{ label: "Name", checked: true }, { label: "Share" }]}>
      <p>Files</p>
    </ContextMenu>,
  );
  fireEvent.contextMenu(screen.getByText("Files"));
  expect(screen.getByRole("menu", { hidden: true }).hasAttribute("data-gutter")).toBe(true);
});

test("a submenu has a gutter for its own choices, and the menu over it none", () => {
  render(<Menu aria-label="View" items={[{ label: "Sort", items: [{ label: "Name", checked: true }] }]} />);
  fireEvent.click(screen.getByRole("button", { name: "View" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Sort" }));
  expect(document.querySelector(".lg-menu-sub")!.hasAttribute("data-gutter")).toBe(true);
  expect(document.querySelector(".lg-menu-card")!.hasAttribute("data-gutter")).toBe(false);
});

test("Increase Contrast strengthens the rail the progress bar draws", () => {
  const token = progress.match(/\.lg-progress \{[^}]*background: var\((--[\w-]+)\)/)![1]!;
  expect(access).toContain(`${token}:`);
});

test("sheets and dialogs with no fields hand their actions an empty list of values", () => {
  const sheet = vi.fn();
  const dialog = vi.fn();
  render(
    <>
      <ActionSheet defaultOpen title="Sheet" actions={[{ label: "Archive", onSelect: sheet }]} />
      <ConfirmationDialog defaultOpen label="Options" title="Dialog" actions={[{ label: "Delete", onSelect: dialog }]} />
    </>,
  );
  fireEvent.click(screen.getByText("Archive"));
  fireEvent.click(screen.getByText("Delete"));
  expect(sheet).toHaveBeenCalledWith([]);
  expect(dialog).toHaveBeenCalledWith([]);
});

test("a confirmation dialog is described by its message", () => {
  render(<ConfirmationDialog defaultOpen label="Options" title="Delete?" message="This can't be undone." actions={[{ label: "Delete" }]} />);
  const id = screen.getByRole("dialog").getAttribute("aria-describedby")!;
  expect(document.getElementById(id)!.textContent).toBe("This can't be undone.");
});

test("a popover's arrow leaves off the dark curve where its card does, on glass clearer than regular", () => {
  vi.stubGlobal("navigator", { userAgent: "Chrome/140.0.0.0" });
  const arrow = document.createElement("span");
  document.body.append(arrow);
  arrow.style.setProperty("--lg-transparency", "0.8");
  fitTone(arrow, 200);
  expect(arrow.style.getPropertyValue("--lg-size-curve")).toBe("");
  arrow.style.setProperty("--lg-transparency", "0.5");
  fitTone(arrow, 200);
  expect(arrow.style.getPropertyValue("--lg-size-curve")).not.toBe("");
  arrow.remove();
});
