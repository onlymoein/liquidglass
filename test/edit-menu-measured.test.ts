import { expect, test } from "vitest";

import base from "../src/styles/base.css?raw";
import css from "../src/styles/edit-menu.css?raw";
import source from "../src/edit-menu.tsx?raw";
import { EDIT_CHEVRON, EDIT_GAP, EDIT_ROW_PADDING } from "../src/internal/edit-placement";

// What the iOS 27.2 simulator's UIEditMenuInteraction measures, which the stylesheet and the
// placement are fitted to. jsdom has no layout, so these read the stylesheet's rules.

// The block of the rule that starts with this selector, not one that only ends with it.
function rule(selector: string): string {
  let at = css.indexOf(`\n${selector} {`);
  while (at > 0 && css[at - 1] === ",") at = css.indexOf(`\n${selector} {`, at + 1);
  expect(at, selector).toBeGreaterThanOrEqual(0);
  return css.slice(at, css.indexOf("}", at));
}

const px = (block: string, property: string): number => {
  const found = new RegExp(`${property}: (-?[\\d.]+)px`).exec(block);
  expect(found, property).not.toBeNull();
  return Number(found![1]);
};

test("the capsule is 46 points tall and round, with 15 point text", () => {
  const menu = rule(".lg-edit-menu");
  expect(px(menu, "height")).toBe(46);
  expect(px(menu, "border-radius")).toBe(23);
  expect(px(menu, "font-size")).toBe(15);
});

test("each item has 17 points either side of its text, and the row 3 at its ends", () => {
  expect(rule(".lg-edit-item,\n.lg-edit-more")).toContain("padding: 0 17px");
  expect(rule(".lg-edit-row")).toContain(`padding: 0 ${EDIT_ROW_PADDING}px`);
});

test("it stands 15 points from what it points at", () => {
  expect(EDIT_GAP).toBe(15);
});

test("the page button is a 35 point circle, 2 points in from the row's end and 2 into the item beside it", () => {
  const more = rule(".lg-edit-more");
  expect(px(more, "width")).toBe(35);
  expect(px(more, "height")).toBe(35);
  expect(more).toContain("border-radius: 50%");
  expect(more).toContain("margin: auto 2px auto -2px");
  expect(rule('.lg-edit-more[data-more="back"]')).toContain("margin: auto -2px auto 2px");
  // 35 wide and 2 out, 2 in: it takes 35 of the row.
  expect(EDIT_CHEVRON).toBe(35 + 2 - 2);
});

test("hairlines are between two items only, 20 points tall, in the fitted tone", () => {
  expect(css).toContain(".lg-edit-row > .lg-edit-item + .lg-edit-item::before");
  expect(css).not.toContain(".lg-edit-row > * + *::before");
  const line = css.slice(css.indexOf(".lg-edit-item + .lg-edit-item::before"));
  expect(line).toContain("top: 13px");
  expect(line).toContain("bottom: 13px");
  expect(line).toContain("width: 1px");
  expect(line).toContain("var(--lg-edit-line)");
});

test("the hairline and the page button are tones that follow the colour scheme", () => {
  const lines = [...base.matchAll(/--lg-edit-line: ([^;]+);/g)].map((found) => found[1]);
  const buttons = [...base.matchAll(/--lg-edit-more: ([^;]+);/g)].map((found) => found[1]);
  // Light, dark, and dark by the system's setting.
  expect(lines).toEqual(["rgb(51 51 51 / 0.115)", "rgb(84 84 84 / 0.5)", "rgb(84 84 84 / 0.5)"]);
  expect(buttons).toEqual(["rgb(118 118 128 / 0.085)", "rgb(118 118 128 / 0.19)", "rgb(118 118 128 / 0.19)"]);
});

test("the glyph is 8 by 14 with a bold stroke", () => {
  expect(source).toContain('viewBox="0 0 8 14" width="8" height="14"');
  expect(source).toContain('strokeWidth="2.2"');
});
