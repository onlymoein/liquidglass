import { describe, expect, test } from "vitest";

import base from "../src/styles/base.css?raw";
import popover from "../src/styles/popover.css?raw";
import { ARROW_FOOT_RADIUS, ARROW_SLOPE, ARROW_TIP_RADIUS, arrowOutline } from "../src/internal/arrow";
import { ARROW, placePopover, POPOVER_EDGE, POPOVER_RADIUS } from "../src/internal/placement";

// What the popover measures on iOS 27.2 (iPhone 17, UIKit's .popover presentation), so a later
// edit to its numbers has to say so.

const numbers = (path: string) => (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

describe("the popover as measured on iOS 27.2", () => {
  test("its arrow is 33 wide, rises 12.6, and its tip touches the trigger", () => {
    expect(ARROW).toEqual({ width: 33, height: 12.6 });
    const trigger = { left: 170, top: 100, width: 60, height: 40 };
    const place = placePopover(trigger, { width: 260, height: 180 }, { side: "bottom", align: "center", arrow: true }, { width: 400, height: 800 });
    // The card stands the arrow's whole height from the trigger: no gap past the tip.
    expect(place.top - (trigger.top + trigger.height)).toBeCloseTo(ARROW.height, 6);
  });

  test("its corners are 34 and it keeps 10 from the window", () => {
    expect(POPOVER_RADIUS).toBe(34);
    expect(POPOVER_EDGE).toBe(10);
    expect(popover).toMatch(/border-radius: var\(--lg-popover-radius, 34px\)/);
    expect(popover).toMatch(/calc\(100vw - 20px\)/);
    expect(popover).not.toMatch(/100vw - 16px/);
  });

  test("its arrow box matches the arrow, and runs a point into the card", () => {
    const rule = popover.match(/\.lg-popover-arrow \{[^}]*\}/)![0];
    expect(rule).toMatch(/top: -12\.6px/);
    expect(rule).toMatch(/left: calc\(var\(--lg-popover-arrow, 50%\) - 16\.5px\)/);
    expect(rule).toMatch(/width: 33px/);
    expect(rule).toMatch(/height: 13\.6px/);
    expect(popover).toMatch(/\.lg-popover-arrow-rim \{[^}]*stroke-width: 0\.5/);
    expect(popover).toMatch(/bottom: -12\.6px/);
  });

  test("its shadow and rim are tokens, lighter in dark mode", () => {
    for (const token of ["--lg-popover-shadow", "--lg-popover-rim"]) {
      expect(base.split(`${token}:`).length - 1, token).toBe(3);
    }
    expect(base).toMatch(/--lg-popover-shadow: rgb\(25 25 35 \/ 0\.12\)/);
    expect(base.match(/--lg-popover-shadow: rgb\(0 0 0 \/ 0\.16\)/g)).toHaveLength(2);
    expect(popover).toMatch(/0 12px 40px var\(--lg-popover-shadow\)/);
  });
});

describe("arrowOutline", () => {
  const { shape, rim } = arrowOutline();
  // Each command's end point: M and L carry one, A carries seven numbers and ends in the last two.
  const ends = (path: string) =>
    [...path.matchAll(/([MLA])([^MLAZ]*)/g)].map(([, command, args]) => {
      const values = numbers(args!);
      return { command: command!, x: values.at(-2)!, y: values.at(-1)!, radius: command === "A" ? values[0]! : 0 };
    });
  const points = ends(rim);

  test("rounds the feet to 7.5 and the tip to 3.25", () => {
    expect([ARROW_FOOT_RADIUS, ARROW_TIP_RADIUS, ARROW_SLOPE]).toEqual([7.5, 3.25, 1.07]);
    expect(points.filter((p) => p.command === "A").map((p) => p.radius)).toEqual([7.5, 3.25, 7.5]);
  });

  test("starts on the card's edge, just inside the box's width, and stays inside the box", () => {
    expect(points[0]).toMatchObject({ command: "M", y: ARROW.height });
    expect(points[0]!.x).toBeGreaterThan(0);
    expect(points[0]!.x).toBeLessThan(ARROW.width / 2);
    for (const { x, y } of points) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(ARROW.width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(ARROW.height);
    }
  });

  test("rounds its tip a little below the top, either side of the middle", () => {
    // The tip's arc runs from the top of the left side to the top of the right.
    const tip = points.findIndex((p) => p.radius === 3.25);
    const [from, to] = [points[tip - 1]!, points[tip]!];
    expect(from.x).toBeLessThan(ARROW.width / 2);
    expect(to.x).toBeGreaterThan(ARROW.width / 2);
    expect(from.y).toBeCloseTo(to.y, 6);
    expect(from.y).toBeGreaterThan(0);
    expect(from.y).toBeLessThan(3.25);
  });

  test("is symmetric about the arrow's middle", () => {
    const first = points[0]!;
    const last = points.at(-1)!;
    expect(first.x + last.x).toBeCloseTo(ARROW.width, 2);
    expect(first.y).toBe(last.y);
    const tip = points.findIndex((p) => p.radius === 3.25);
    expect(points[tip - 1]!.x + points[tip]!.x).toBeCloseTo(ARROW.width, 2);
  });

  test("the shape is the rim closed a point below the card's edge", () => {
    expect(shape.startsWith(`M${points[0]!.x} ${ARROW.height + 1} L`)).toBe(true);
    expect(shape.endsWith(" Z")).toBe(true);
    expect(shape).toContain(rim.slice(1));
  });
});
