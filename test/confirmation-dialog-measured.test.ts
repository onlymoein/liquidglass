import { describe, expect, test } from "vitest";

import base from "../src/styles/base.css?raw";
import confirmation from "../src/styles/confirmation-dialog.css?raw";
import { ORDER } from "../src/styles/order";

// What the anchored confirmation dialog measures on iOS 27.2 (iPhone 17, SwiftUI's
// .confirmationDialog on a button), so a later edit to its numbers has to say so.

describe("the confirmation dialog as measured on iOS 27.2", () => {
  test("is 240.33 wide, with its pills 207 wide and 16.67 in from each edge", () => {
    expect(confirmation).toMatch(/--lg-popover-width: 240\.33px/);
    expect(confirmation).toMatch(/--lg-popover-padding: 16\.33px 16\.67px 16px/);
    // 240.33 less the two insets.
    expect(240.33 - 2 * 16.67).toBeCloseTo(207, 1);
  });

  test("its pills are 48 tall with a 24 radius and 8 between them", () => {
    expect(confirmation).toMatch(/\.lg-confirm-action \{[^}]*height: 48px/);
    expect(confirmation).toMatch(/\.lg-confirm-action \{[^}]*border-radius: 24px/);
    expect(confirmation).toMatch(/\.lg-confirm-actions \{[^}]*gap: 8px/);
  });

  test("its text is 17 semibold on a 24 line over a 15 message on a 22 line, 24 above the pills", () => {
    expect(confirmation).toMatch(/\.lg-confirm-title \{[^}]*font-size: 17px;[^}]*font-weight: 600;[^}]*line-height: 24px/);
    expect(confirmation).toMatch(/\.lg-confirm-message \{[^}]*font-size: 15px;[^}]*line-height: 22px/);
    // The title's glyphs start 27.67 below the card's top, and the message's last line ends 24 above the pills.
    expect(confirmation).toMatch(/\.lg-confirm-text \{[^}]*margin: 0 0 18px;[^}]*padding: 7px 13\.33px 0/);
  });

  test("its pill and message are tokens, as light as iOS draws them in dark mode", () => {
    for (const token of ["--lg-confirm-action", "--lg-confirm-message"]) {
      expect(base.match(new RegExp(`${token}:`, "g"))).toHaveLength(3);
    }
    expect(base).toMatch(/--lg-confirm-action: rgb\(0 0 0 \/ 0\.153\)/);
    expect(base.match(/--lg-confirm-action: rgb\(255 255 255 \/ 0\.2\)/g)).toHaveLength(2);
    expect(confirmation).toMatch(/background: var\(--lg-confirm-action\)/);
    expect(confirmation).toMatch(/color: var\(--lg-confirm-message\)/);
  });

  test("its part comes after the popover's in the stylesheet", () => {
    expect(ORDER.indexOf("confirmation-dialog")).toBeGreaterThan(ORDER.indexOf("popover"));
  });
});
