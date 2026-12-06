import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { Button, Toolbar, ToolbarGroup } from "../src";

const bar = () => (
  <Toolbar aria-label="Editor">
    <ToolbarGroup aria-label="History">
      <Button>Undo</Button>
      <Button>Redo</Button>
    </ToolbarGroup>
  </Toolbar>
);

// One rule's declarations, by its exact selector, from the stylesheet the toolbar brings in.
const rule = (selector: string) => {
  render(bar());
  const css = document.querySelector('style[data-liquidglass="toolbar"]')!.textContent!;
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  expect(match, selector).not.toBeNull();
  return match![1];
};

const label = ".lg-toolbar-group > .lg-button:not([data-icon])";
const icon = '.lg-toolbar-group > .lg-button[data-icon="only"]';

test("pads a label as iOS 27.2 does: 16.15 alone, 15.5 between buttons and 10.75 at a capsule's ends", () => {
  expect(rule(label)).toContain("padding: 0 15.5px");
  expect(rule(`${label}:first-of-type`)).toContain("padding-left: 10.75px");
  expect(rule(`${label}:last-of-type`)).toContain("padding-right: 10.75px");
  expect(rule(`${label}:only-of-type`)).toContain("padding: 0 16.15px");
});

test("sizes an icon to its content, not a fixed 50: 14.3 between buttons, 10.5 at the ends, a 44 circle alone", () => {
  expect(rule(icon)).toContain("width: auto");
  expect(rule(icon)).toContain("padding: 0 14.3px");
  expect(rule(`${icon}:first-of-type`)).toContain("padding-left: 10.5px");
  expect(rule(`${icon}:last-of-type`)).toContain("padding-right: 10.5px");
  expect(rule(`${icon}:only-of-type`)).toContain("width: 44px");
});

test("finds a capsule's first and last button among buttons, so a copy layer beside each can't hide them", () => {
  render(bar());
  const sheet = document.querySelector('style[data-liquidglass="toolbar"]')!.textContent!;
  expect(sheet).not.toMatch(/\.lg-toolbar-group > \.lg-button[^{]*:(first|last|only)-child/);
});
