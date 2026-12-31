import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { Alert } from "../src";

// Measured on the iOS 27.2 simulator (iPhone 17): an alert's action pill is its card shifted by a
// fixed amount (31 levels darker in light mode, 28 lighter in dark) over every page. A tint over
// the card can't shift by a fixed amount, so the tint is the one that stays closest across pages.
const tints = () => {
  render(<Alert open title="Delete?" actions={[{ label: "Cancel", role: "cancel" }]} />);
  const base = document.querySelector('style[data-liquidglass="base"]')!.textContent!;
  // Light, then dark by the theme attribute, then dark by the system setting.
  return [...base.matchAll(/--lg-action:\s*rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\);/g)].map((match) => ({
    grey: Number(match[1]),
    alpha: Number(match[4]),
  }));
};

test("the action pill is tinted as fitted to iOS 27.2", () => {
  expect(tints()).toEqual([
    { grey: 0, alpha: 0.18 },
    { grey: 255, alpha: 0.145 },
    { grey: 255, alpha: 0.145 },
  ]);
});

test("the pill lands within 10 levels of iOS over white, grey and black pages", () => {
  const [light, dark] = tints();
  const over = (tint: { grey: number; alpha: number }, card: number) => (1 - tint.alpha) * card + tint.alpha * tint.grey;
  // [the library's card, iOS's pill] over a white, 75%, 50%, 25% grey and a black page.
  const lightPairs = [[240, 206], [216, 184], [190, 159], [164, 132], [139, 105]] as const;
  const darkPairs = [[123, 145], [102, 131], [80, 111], [58, 86], [36, 60]] as const;
  for (const [card, pill] of lightPairs) expect(Math.abs(over(light!, card) - pill)).toBeLessThan(10);
  for (const [card, pill] of darkPairs) expect(Math.abs(over(dark!, card) - pill)).toBeLessThan(10);
});
