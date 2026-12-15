import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { Alert, Button } from "../src";

const part = (name: string) => document.querySelector(`style[data-liquidglass="${name}"]`)!.textContent!;
// Light, then dark by the theme attribute, then dark by the system setting.
const tokens = (name: string) => [...part("base").matchAll(new RegExp(`--lg-${name}:\\s*#([0-9a-f]{6});`, "g"))].map((match) => match[1]!);
const channels = (hex: string) => [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16));

test("draws red text on glass in iOS 27.2's red, which has no pink in it, and an alert's a touch darker", () => {
  render(
    <>
      <Button destructive>Delete</Button>
      <Alert open title="Delete?" actions={[{ label: "Delete", role: "destructive" }]} />
    </>,
  );
  expect(tokens("destructive-ink")).toEqual(["f73236", "ff696c", "ff696c"]);
  expect(tokens("alert-destructive")).toEqual(["e8282b", "ff6e71", "ff6e71"]);
  // Measured over every backdrop, iOS keeps blue within 4 levels of green; the old pink had it 18 and 20 above.
  for (const hex of [...tokens("destructive-ink"), ...tokens("alert-destructive")]) {
    const [, green, blue] = channels(hex);
    expect(Math.abs(blue! - green!)).toBeLessThanOrEqual(5);
  }
  // The button and the alert each read their own; a menu keeps its own red.
  expect(part("alert")).toMatch(/\.lg-alert-action\[data-destructive\]\s*\{\s*color:\s*var\(--lg-alert-destructive\);/);
  expect(part("button")).toMatch(/\.lg-button\[data-destructive\]:not\(\[data-tint\]\)\s*\{\s*--lg-tint:\s*var\(--lg-destructive-ink\);/);
});
