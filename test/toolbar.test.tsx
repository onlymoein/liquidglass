import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, test } from "vitest";

import { Button, Toolbar, ToolbarGroup } from "../src";

const bar = (edge?: "uniform" | "soft" | "none") => (
  <Toolbar aria-label="Editor" edge={edge}>
    <ToolbarGroup aria-label="History">
      <Button>Undo</Button>
      <Button disabled>Redo</Button>
    </ToolbarGroup>
    <ToolbarGroup aria-label="Share">
      <Button>Share</Button>
    </ToolbarGroup>
  </Toolbar>
);

test("groups its actions on glass and forwards its ref", () => {
  const ref = createRef<HTMLDivElement>();
  render(<Toolbar ref={ref} aria-label="Editor" />);
  expect(ref.current).toBe(screen.getByRole("toolbar", { name: "Editor" }));
  expect(ref.current?.dataset.edge).toBe("uniform");

  render(bar());
  expect(screen.getByRole("group", { name: "History" }).className).toBe("lg-glass lg-toolbar-group");
});

test("moves between its actions with the arrow keys, skipping disabled ones", () => {
  render(bar());
  const undo = screen.getByRole("button", { name: "Undo" });
  const share = screen.getByRole("button", { name: "Share" });

  undo.focus();
  fireEvent.keyDown(undo, { key: "ArrowRight" });
  expect(document.activeElement).toBe(share);
  fireEvent.keyDown(share, { key: "ArrowRight" });
  expect(document.activeElement).toBe(undo);
  fireEvent.keyDown(undo, { key: "End" });
  expect(document.activeElement).toBe(share);
  fireEvent.keyDown(share, { key: "Home" });
  expect(document.activeElement).toBe(undo);
});

test("frosts its edge once content scrolls under it", () => {
  const { container } = render(<div style={{ overflowY: "auto" }}>{bar()}</div>);
  const box = container.firstElementChild as HTMLElement;
  const toolbar = screen.getByRole("toolbar");
  expect(toolbar.hasAttribute("data-scrolled")).toBe(false);

  box.scrollTop = 40;
  fireEvent.scroll(box);
  expect(toolbar.hasAttribute("data-scrolled")).toBe(true);

  box.scrollTop = 0;
  fireEvent.scroll(box);
  expect(toolbar.hasAttribute("data-scrolled")).toBe(false);
});

test("leaves its edge alone when asked to", () => {
  const { container } = render(<div style={{ overflowY: "auto" }}>{bar("none")}</div>);
  const box = container.firstElementChild as HTMLElement;
  box.scrollTop = 40;
  fireEvent.scroll(box);
  const toolbar = screen.getByRole("toolbar");
  expect(toolbar.hasAttribute("data-scrolled")).toBe(false);
  expect(toolbar.hasAttribute("data-edge")).toBe(false);
});

test("pressing a button in a group grows and lights the group's glass, as iOS does", () => {
  render(bar());
  const undo = screen.getByRole("button", { name: "Undo" });
  const group = screen.getByRole("group", { name: "History" });
  fireEvent.pointerDown(undo, { pointerId: 1, isPrimary: true, button: 0, pointerType: "touch", clientX: 10, clientY: 10 });
  expect(group.hasAttribute("data-pressed")).toBe(true);
  expect(undo.style.scale).toBe("");
  fireEvent.pointerUp(window, { pointerId: 1 });
  expect(group.hasAttribute("data-pressed")).toBe(false);
});

test("a filled button in a group keeps its own glass when pressed", () => {
  render(
    <Toolbar aria-label="Editor">
      <ToolbarGroup aria-label="Save">
        <Button variant="filled">Save</Button>
      </ToolbarGroup>
    </Toolbar>,
  );
  const save = screen.getByRole("button", { name: "Save" });
  fireEvent.pointerDown(save, { pointerId: 1, isPrimary: true, button: 0, pointerType: "touch", clientX: 10, clientY: 10 });
  expect(screen.getByRole("group", { name: "Save" }).hasAttribute("data-pressed")).toBe(false);
  expect(save.hasAttribute("data-pressed")).toBe(true);
  fireEvent.pointerUp(window, { pointerId: 1 });
});

// Measured on iOS 27.2 (iPhone 17): a bottom toolbar's glass is 48 points tall and 28 in from
// the sides and bottom, a lone icon is a 48-point circle, and icons in a group take 50 points, 4 apart.
const rule = (selector: string) => {
  const css = document.querySelector('style[data-liquidglass="toolbar"]')!.textContent!;
  const start = css.indexOf(`${selector} {`);
  expect(start, selector).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf("}", start));
};

test("a bottom toolbar floats over the end of what scrolls and frosts nothing under it", () => {
  const { container } = render(
    <div style={{ overflowY: "auto" }}>
      <p>Mail</p>
      <Toolbar aria-label="Message" placement="bottom" edge="uniform">
        <ToolbarGroup aria-label="File">
          <Button aria-label="Move" icon={<svg />} />
          <Button aria-label="Delete" icon={<svg />} />
        </ToolbarGroup>
        <ToolbarGroup aria-label="Write">
          <Button aria-label="Compose" icon={<svg />} />
        </ToolbarGroup>
      </Toolbar>
    </div>,
  );
  const toolbar = screen.getByRole("toolbar", { name: "Message" });
  expect(toolbar.dataset.placement).toBe("bottom");
  expect(toolbar.hasAttribute("data-edge")).toBe(false);

  const box = container.firstElementChild as HTMLElement;
  box.scrollTop = 40;
  fireEvent.scroll(box);
  expect(toolbar.hasAttribute("data-scrolled")).toBe(false);

  // A top bar keeps its band, and says nothing about where it sits.
  render(bar());
  const top = screen.getByRole("toolbar", { name: "Editor" });
  expect(top.hasAttribute("data-placement")).toBe(false);
  expect(top.dataset.edge).toBe("uniform");
});

test("a bottom toolbar takes iOS 27's measured sizes", () => {
  render(<Toolbar aria-label="Message" placement="bottom" />);
  const bottom = '.lg-toolbar[data-placement="bottom"]';
  expect(rule(bottom)).toMatch(/bottom: 0;[\s\S]*padding: 0 28px 28px;[\s\S]*pointer-events: none;/);
  expect(rule(`${bottom} > *`)).toContain("pointer-events: auto;");
  expect(rule(`${bottom} .lg-toolbar-group`)).toMatch(/gap: 4px;[\s\S]*height: 48px;[\s\S]*border-radius: 24px;/);
  expect(rule(`${bottom} .lg-toolbar-group > .lg-button[data-icon="only"]`)).toMatch(/min-width: 50px;[\s\S]*padding: 0 12px;/);
  expect(rule(`${bottom} .lg-toolbar-group > .lg-button[data-icon="only"]:only-of-type`)).toContain("width: 48px;");
  // Pieces of glass sit 12 points apart, at the top as at the bottom.
  expect(rule(".lg-toolbar")).toContain("gap: 12px;");
});
