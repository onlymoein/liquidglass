import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { Button, Toolbar, ToolbarGroup } from "../src";

const bar = () =>
  render(
    <Toolbar aria-label="Editor">
      <ToolbarGroup aria-label="Actions">
        <Button>Edit</Button>
        <Button bold>Done</Button>
      </ToolbarGroup>
    </Toolbar>,
  );

// One rule's declarations, by its exact selector, from a stylesheet the components bring in.
const rule = (sheet: string, selector: string) => {
  const css = document.querySelector(`style[data-liquidglass="${sheet}"]`)!.textContent!;
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  expect(match, selector).not.toBeNull();
  return match![1];
};

test("sets a toolbar's labels in medium weight, as iOS 27.2 does, and leaves icons alone", () => {
  bar();
  expect(rule("toolbar", ".lg-toolbar-group > .lg-button:not([data-icon])")).toContain("font-weight: 500");
  const css = document.querySelector('style[data-liquidglass="toolbar"]')!.textContent!;
  expect(css).not.toMatch(/\.lg-toolbar-group > \.lg-button\s*\{[^}]*font-weight/);
});

test("bold sets the confirming button semibold, in a toolbar and out of one", () => {
  const { getByText } = bar();
  expect(getByText("Done").hasAttribute("data-bold")).toBe(true);
  expect(getByText("Edit").hasAttribute("data-bold")).toBe(false);
  expect(rule("toolbar", ".lg-toolbar-group > .lg-button[data-bold]")).toContain("font-weight: 600");
  expect(rule("button", ".lg-button[data-bold]")).toContain("font-weight: 600");
});

test("pads a lone label 16.15 either side now that it is medium weight", () => {
  bar();
  expect(rule("toolbar", ".lg-toolbar-group > .lg-button:not([data-icon]):only-of-type")).toContain("padding: 0 16.15px");
});
