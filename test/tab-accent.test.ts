import { expect, test } from "vitest";

import base from "../src/styles/base.css?inline";

// Measured on the iOS 27.2 simulator (iPhone 17): the selected tab's accent comes from what is
// behind the bar. CSS can't read that, so each mode takes the value over the page it usually has.
const hex = (value: string) => value.match(/[0-9a-f]{2}/gi)!.map((part) => parseInt(part, 16));
const accents = [...base.matchAll(/--lg-tab-accent: #([0-9a-f]{6});/g)].map((match) => hex(match[1]!));

test("the tab bar's accent is iOS's over a light page in light mode and over a dark one in dark mode", () => {
  // The light block, the dark block, and the dark block again for a system that prefers dark.
  expect(accents).toEqual([
    [0, 121, 236],
    [35, 180, 255],
    [35, 180, 255],
  ]);
});

test("each accent sits between the two greys iOS was measured over", () => {
  const [light, dark] = accents;
  // Light mode: (0,102,211) over grey 64 to (0,121,236) over grey 192.
  expect(light![1]).toBeGreaterThanOrEqual(102);
  expect(light![1]).toBeLessThanOrEqual(121);
  expect(light![2]).toBeGreaterThanOrEqual(211);
  expect(light![2]).toBeLessThanOrEqual(236);
  // Dark mode: (35,180,255) over grey 64 to (73,218,255) over grey 192.
  expect(dark![0]).toBeGreaterThanOrEqual(35);
  expect(dark![0]).toBeLessThanOrEqual(73);
  expect(dark![1]).toBeGreaterThanOrEqual(180);
  expect(dark![1]).toBeLessThanOrEqual(218);
});
