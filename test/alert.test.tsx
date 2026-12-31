import { act, fireEvent, render, screen } from "@testing-library/react";
import { Profiler } from "react";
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

test("draws the preferred action filled, and a disabled one can't be chosen", () => {
  const save = vi.fn();
  render(
    <Alert
      open
      title="Save?"
      actions={[{ label: "Cancel", role: "cancel" }, { label: "Later", disabled: true, onSelect: save }, { label: "Save", preferred: true }]}
    />,
  );
  expect(screen.getByText("Save").hasAttribute("data-preferred")).toBe(true);
  expect(screen.getByText("Cancel").hasAttribute("data-preferred")).toBe(false);
  expect((screen.getByText("Later") as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByText("Later"));
  expect(save).not.toHaveBeenCalled();
});

test("fields: the first takes focus, and the action gets what was typed", () => {
  const rename = vi.fn();
  render(
    <Alert
      open
      title="Rename"
      fields={[{ placeholder: "Name", defaultValue: "Box" }, { placeholder: "Note", type: "password" }]}
      actions={[{ label: "Cancel", role: "cancel" }, { label: "Save", preferred: true, onSelect: rename }]}
    />,
  );
  const name = screen.getByLabelText("Name") as HTMLInputElement;
  const note = screen.getByLabelText("Note") as HTMLInputElement;
  expect(document.activeElement).toBe(name);
  expect(name.value).toBe("Box");
  expect(note.type).toBe("password");
  fireEvent.change(name, { target: { value: "Pallet" } });
  fireEvent.change(note, { target: { value: "fragile" } });
  fireEvent.click(screen.getByText("Save"));
  expect(rename).toHaveBeenCalledWith(["Pallet", "fragile"]);
});

test("fields: Escape runs the cancel action with the values, and reopening starts from the defaults", () => {
  vi.useFakeTimers();
  const cancel = vi.fn();
  const { rerender } = render(
    <Alert open title="Rename" fields={[{ placeholder: "Name", defaultValue: "Box" }]} actions={[{ label: "Cancel", role: "cancel", onSelect: cancel }]} />,
  );
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Pallet" } });
  fireEvent(dialog(), new Event("cancel", { cancelable: true }));
  expect(cancel).toHaveBeenCalledWith(["Pallet"]);
  const props = { title: "Rename", fields: [{ placeholder: "Name", defaultValue: "Box" }], actions: [{ label: "Cancel", role: "cancel" as const }] };
  rerender(<Alert open={false} {...props} />);
  act(() => {
    vi.advanceTimersByTime(200);
  });
  expect(dialog().dataset.phase).toBe("closed");
  rerender(<Alert open {...props} />);
  expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Box");
  vi.useRealTimers();
});

test("Return in a field chooses the preferred action, never a disabled or a missing one", () => {
  const save = vi.fn();
  const { rerender } = render(
    <Alert open title="Rename" fields={[{ placeholder: "Name" }]} actions={[{ label: "Cancel", role: "cancel" }, { label: "Save", preferred: true, onSelect: save }]} />,
  );
  fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Enter" });
  expect(save).toHaveBeenCalledTimes(1);
  rerender(<Alert open title="Rename" fields={[{ placeholder: "Name" }]} actions={[{ label: "Save", preferred: true, disabled: true, onSelect: save }]} />);
  fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Enter" });
  expect(save).toHaveBeenCalledTimes(1);
  rerender(<Alert open title="Rename" fields={[{ placeholder: "Name" }]} actions={[{ label: "Save", onSelect: save }]} />);
  fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Enter" });
  expect(save).toHaveBeenCalledTimes(1);
});

test("Return on a button leaves it to the button's own click", () => {
  const save = vi.fn();
  render(<Alert open title="Save?" actions={[{ label: "Cancel", role: "cancel" }, { label: "Save", preferred: true, onSelect: save }]} />);
  fireEvent.keyDown(screen.getByText("Cancel"), { key: "Enter" });
  expect(save).not.toHaveBeenCalled();
});

test("an alert without fields is as before", () => {
  render(<Alert open title="Delete?" actions={[{ label: "Cancel", role: "cancel" }]} />);
  expect(document.querySelector(".lg-alert-fields")).toBeNull();
  expect(document.querySelector(".lg-alert-card")?.hasAttribute("data-fields")).toBe(false);
});

test("Escape does not run a cancel action that is disabled, and leaves the alert open", () => {
  const cancel = vi.fn();
  const onOpenChange = vi.fn();
  render(
    <Alert open onOpenChange={onOpenChange} title="Delete?" actions={[{ label: "Cancel", role: "cancel", disabled: true, onSelect: cancel }, { label: "Delete" }]} />,
  );
  fireEvent(dialog(), new Event("cancel", { cancelable: true }));
  expect(cancel).not.toHaveBeenCalled();
  expect(onOpenChange).not.toHaveBeenCalled();
});

test("fields reopen from the defaults they have now, not the ones they had when it closed", () => {
  vi.useFakeTimers();
  const actions = [{ label: "Cancel", role: "cancel" as const }];
  const { rerender } = render(<Alert open title="Rename" fields={[{ placeholder: "Name", defaultValue: "Box" }]} actions={actions} />);
  rerender(<Alert open={false} title="Rename" fields={[{ placeholder: "Name", defaultValue: "Box" }]} actions={actions} />);
  act(() => {
    vi.advanceTimersByTime(200);
  });
  expect(dialog().dataset.phase).toBe("closed");
  // The default changes while it is shut.
  rerender(<Alert open={false} title="Rename" fields={[{ placeholder: "Name", defaultValue: "Crate" }]} actions={actions} />);
  rerender(<Alert open title="Rename" fields={[{ placeholder: "Name", defaultValue: "Crate" }]} actions={actions} />);
  expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Crate");
  vi.useRealTimers();
});

test("a field with no label or placeholder is named by the alert's title", () => {
  render(<Alert open title="Rename item" fields={[{}, { placeholder: "Note" }, { "aria-label": "Tag" }]} actions={[{ label: "Cancel", role: "cancel" }]} />);
  expect(screen.getByRole("textbox", { name: "Rename item" })).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Note" })).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Tag" })).toBeTruthy();
});

test("an alert that mounts shut commits once: it sets no state in a layout effect, which would start the page's other effects early", () => {
  const commits = vi.fn();
  render(
    <Profiler id="alert" onRender={commits}>
      <Alert title="Rename" fields={[{ placeholder: "Name", defaultValue: "Box" }]} actions={[{ label: "Cancel", role: "cancel" }]} />
    </Profiler>,
  );
  expect(commits).toHaveBeenCalledTimes(1);
});

test("draws the preferred action cyan in dark mode only, and keeps the filled button's colour in light", () => {
  render(<Alert open title="Save?" actions={[{ label: "Cancel", role: "cancel" }, { label: "Save", preferred: true }]} />);
  const css = (name: string) => document.querySelector(`style[data-liquidglass="${name}"]`)!.textContent!;
  const base = css("base");
  // The light block (which a nested light theme also matches) clears the token, so light keeps the filled button's colour.
  const light = base.slice(0, base.indexOf(':where([data-theme="dark"])'));
  expect(light).toContain("--lg-fill-preferred: initial");
  // Both dark blocks, the attribute and the system setting, set the measured cyan.
  expect(base.match(/--lg-fill-preferred: rgb\(46 192 255\)/g)).toHaveLength(2);
  // The action reads the token, and falls back to the filled button's colour where it isn't set.
  const rule = css("alert").match(/\.lg-alert-action\[data-preferred\] \{[^}]*\}/)![0];
  expect(rule).toContain("var(\n    --lg-fill-preferred,");
  expect(rule).toContain("var(--lg-fill-shade)");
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
