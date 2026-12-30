import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { ActionSheet, Button, Slider } from "../src";
import access from "../src/styles/access.css?inline";
import { ORDER } from "../src/styles/order";

const parts = () => [...document.querySelectorAll("style[data-liquidglass]")].map((style) => style.getAttribute("data-liquidglass")!);

test("brings in only the styles of the components on the page", () => {
  render(<Button>Done</Button>);
  expect(parts()).toContain("base");
  expect(parts()).toContain("button");
  expect(parts()).not.toContain("menu");
  expect(parts()).not.toContain("sheet");
  expect(document.querySelector('style[data-liquidglass="button"]')!.textContent).toContain(".lg-button");
});

test("adds each part once, first in the head, in the stylesheet's order whichever comes first", () => {
  // The slider is drawn after the button, but its part comes before the menu's and after the
  // button's, as in the stylesheet.
  render(<Slider aria-label="Volume" />);
  render(<Button>Again</Button>);
  const names = parts();
  expect(new Set(names).size).toBe(names.length);
  expect(names).toEqual([...names].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)));
  // What accessibility settings override comes last, so it wins.
  expect(names.at(-1)).toBe("access");
  expect(document.head.firstElementChild!.getAttribute("data-liquidglass")).toBe("base");
});

test("an action sheet brings its own part, the alert's card it is drawn on, and the shared fade, and not the menu's", () => {
  render(<ActionSheet defaultOpen actions={[{ label: "Done" }]} aria-label="Choices" />);
  expect(parts()).toContain("action-sheet");
  expect(parts()).toContain("layer");
  expect(parts()).toContain("alert");
  expect(parts()).not.toContain("menu");
  // Its scrim and reduced-motion rules use lg-fade-in, so that must be in a part every page has.
  expect(document.querySelector('style[data-liquidglass="popup"]')!.textContent).toContain("@keyframes lg-fade-in");
});

// jsdom doesn't run media queries, so the accessibility rules are read from the sheet itself:
// the numbers are the ones measured on the iOS 27.2 simulator, on glass buttons.
const block = (css: string, query: string) => {
  const start = css.indexOf(`@media (${query}) {`);
  expect(start, `${query} block`).toBeGreaterThanOrEqual(0);
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(start, i + 1);
  }
  throw new Error(`${query} block never closes`);
};

test("Reduce Transparency makes glass opaque and the filled button the plain system colour, as on iOS", () => {
  const css = block(access, "prefers-reduced-transparency: reduce");
  // White in light mode and rgb(20 20 20) in dark, constant whatever is behind.
  expect(css).toMatch(/:where\(:root, \[data-theme\]\) \{[^}]*--lg-glass-tinted: rgb\(255 255 255 \/ 0\.96\)/);
  expect(css).toMatch(/:where\(\[data-theme="dark"\]\) \{[^}]*--lg-glass-tinted: rgb\(20 20 20\)/);
  expect(css).toMatch(/prefers-color-scheme: dark\) \{\s*:where\(:root:not\(\[data-theme="light"\]\)\) \{[^}]*--lg-glass-tinted: rgb\(20 20 20\)/);
  // The filled button drops the shade and the see-through of normal mode.
  expect(css).toMatch(/--lg-fill-shade: 0%;\s*--lg-fill-alpha: 100%/);
  expect(css).toMatch(/\.lg-glass \{\s*--lg-transparency: 0;/);
});

test("Increase Contrast keeps glass part see-through and draws no outline iOS doesn't", () => {
  const css = block(access, "prefers-contrast: more");
  expect(css).toMatch(/--lg-more-transparency: 0\.265/);
  expect(css).toMatch(/\[data-theme="dark"\]\) \{[^}]*--lg-more-transparency: 0\.037/);
  expect(css).toMatch(/\.lg-glass \{\s*--lg-transparency: var\(--lg-more-transparency\)/);
  // iOS 27.2 draws the same rim on a glass button with the setting on as with it off.
  expect(css).not.toContain("--lg-edge");
  // A tint of the app's own is left alone: the shade and see-through of normal mode stay for it,
  // so they are reset on the untinted button and nowhere above it.
  expect(css).toMatch(/\.lg-button\[data-variant="filled"\]:not\(\[data-tint\]\) \{[^}]*--lg-fill-shade: 0%;[^}]*--lg-fill-alpha: 100%/);
  expect(css).not.toMatch(/:where\([^)]*\) \{[^}]*--lg-fill-(shade|alpha)/);
  expect(css).toContain('.lg-button[data-variant="filled"][data-destructive]:not([data-tint])');
});

test("with both settings on, the opaque glass of Reduce Transparency wins", () => {
  expect(access.indexOf("prefers-contrast: more")).toBeLessThan(access.indexOf("prefers-reduced-transparency: reduce"));
});
