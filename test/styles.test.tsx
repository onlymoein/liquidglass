import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { ActionSheet, Button, Slider } from "../src";
import access from "../src/styles/access.css?inline";
import base from "../src/styles/base.css?inline";
import { ORDER } from "../src/styles/order";
import progress from "../src/styles/progress.css?inline";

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
const blocks = (css: string, query: string) => {
  const found: string[] = [];
  for (let start = css.indexOf(`@media (${query}) {`); start >= 0; start = css.indexOf(`@media (${query}) {`, start + 1)) {
    let depth = 0;
    for (let i = css.indexOf("{", start); i < css.length; i++) {
      if (css[i] === "{") depth++;
      if (css[i] === "}" && --depth === 0) {
        found.push(css.slice(start, i + 1));
        break;
      }
    }
  }
  expect(found.length, `${query} block`).toBeGreaterThan(0);
  return found;
};
const block = (css: string, query: string) => blocks(css, query).join("\n");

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

test("Increase Contrast darkens the switch, slider, progress bar and tab bar accent in light mode and lightens them in dark mode, as on iOS", () => {
  const css = block(access, "prefers-contrast: more");
  // The switch's green, the blue of the slider, progress bar and tab bar, and the progress bar's stronger rail.
  expect(css).toMatch(/:where\(:root, \[data-theme\]\) \{[^}]*--lg-on: rgb\(0 137 50\);[^}]*--lg-fill: rgb\(30 110 244\);[^}]*--lg-tab-accent: rgb\(30 110 244\);[^}]*--lg-progress-rail: rgb\(118 118 128 \/ 0\.28\)/);
  expect(css).toMatch(/:where\(\[data-theme="dark"\]\) \{[^}]*--lg-on: rgb\(74 217 104\);[^}]*--lg-fill: rgb\(92 184 255\);[^}]*--lg-tab-accent: rgb\(92 184 255\);[^}]*--lg-progress-rail: rgb\(118 118 128 \/ 0\.44\);[^}]*--lg-selection-filter: brightness\(0\.4\)/);
  expect(css).toMatch(/prefers-color-scheme: dark\) \{\s*:where\(:root:not\(\[data-theme="light"\]\)\) \{[^}]*--lg-on: rgb\(74 217 104\);[^}]*--lg-tab-accent: rgb\(92 184 255\);[^}]*brightness\(0\.4\)/);
});

test("Reduce Transparency gives the tab bar one plain blue and a dimmer pill, and leaves the switch, slider and progress bar their colours", () => {
  const [first] = blocks(access, "prefers-reduced-transparency: reduce");
  expect(first).toMatch(/:where\(:root, \[data-theme\]\) \{[^}]*--lg-tab-accent: rgb\(0 131 248\);[^}]*--lg-selection-filter: brightness\(0\.93\)/);
  expect(first).toMatch(/:where\(\[data-theme="dark"\]\) \{[^}]*--lg-tab-accent: rgb\(0 145 255\);[^}]*--lg-selection-filter: brightness\(0\)/);
  expect(first).toMatch(/prefers-color-scheme: dark\) \{\s*:where\(:root:not\(\[data-theme="light"\]\)\) \{[^}]*--lg-tab-accent: rgb\(0 145 255\);[^}]*brightness\(0\)/);
  const css = block(access, "prefers-reduced-transparency: reduce");
  expect(css).not.toMatch(/--lg-(on|fill|progress-rail):/);
});

test("with both settings on, the accents of Increase Contrast win and the opaque glass of Reduce Transparency wins", () => {
  const first = access.indexOf("prefers-reduced-transparency: reduce");
  const more = access.indexOf("prefers-contrast: more");
  const last = access.indexOf("prefers-reduced-transparency: reduce", more);
  // Tab bar accents: Reduce Transparency's come first, Increase Contrast's after them.
  expect(first).toBeLessThan(more);
  expect(access.slice(first, more)).toContain("--lg-tab-accent");
  // Glass: Increase Contrast's translucent glass comes before Reduce Transparency's opaque glass.
  expect(more).toBeLessThan(last);
  const both = access.indexOf("@media (prefers-reduced-transparency: reduce) and (prefers-contrast: more)");
  expect(access.slice(last, both)).toContain("--lg-transparency: 0;");
  expect(access.slice(last, both)).not.toContain("--lg-tab-accent");
});

test("with both settings on, glass is a little see-through, between the opaque glass of Reduce Transparency and the translucent glass of Increase Contrast, as on iOS", () => {
  const css = block(access, "prefers-reduced-transparency: reduce) and (prefers-contrast: more");
  // 83% white in light mode and 89% near-black in dark: an alert card and the tab bar come out
  // 229 over black rising about 0.1 per step of backdrop (light), 28 rising about 0.07 (dark).
  expect(css).toMatch(/:where\(:root, \[data-theme\]\) \{[^}]*--lg-glass-tinted: rgb\(255 255 255 \/ 0\.83\)/);
  expect(css).toMatch(/:where\(\[data-theme="dark"\]\) \{[^}]*--lg-glass-tinted: rgb\(28 28 28 \/ 0\.89\)/);
  expect(css).toMatch(/prefers-color-scheme: dark\) \{\s*:where\(:root:not\(\[data-theme="light"\]\)\) \{[^}]*--lg-glass-tinted: rgb\(28 28 28 \/ 0\.89\)/);
  // It only loosens the tint: Reduce Transparency's `--lg-transparency: 0` stays, and nothing else moves.
  expect(css).not.toContain("--lg-transparency");
  expect(css.match(/--lg-[a-z-]+:/g)!.every((name) => name === "--lg-glass-tinted:")).toBe(true);
  // It comes after both settings' own blocks, so it wins with both on, and it never applies with one.
  const both = access.indexOf("@media (prefers-reduced-transparency: reduce) and (prefers-contrast: more)");
  expect(both).toBeGreaterThan(access.indexOf("prefers-contrast: more"));
  expect(both).toBeGreaterThan(access.lastIndexOf("@media (prefers-reduced-transparency: reduce) {"));
});

test("the progress bar's rail is the system fill iOS draws, 20% in light mode and 36% in dark, stronger than the segmented track's", () => {
  expect(base).toMatch(/--lg-progress-rail: rgb\(118 118 128 \/ 0\.2\)/);
  expect(base.match(/--lg-progress-rail: rgb\(118 118 128 \/ 0\.36\)/g)).toHaveLength(2);
  expect(progress).toMatch(/\.lg-progress \{[^}]*background: var\(--lg-progress-rail\)/);
});
