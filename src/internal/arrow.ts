import { ARROW } from "./placement";

/**
 * The outline of a popover's arrow, as UIKit's draws it on iOS 27.2: two straight sides rising
 * at a slope of 1.07 (47 degrees), a tip rounded to a 3.25 radius, and feet rounded in to the
 * card's edge with a 7.5 radius, so it flows out of the card rather than standing on it. These
 * are fitted to the outline of the simulator's popover to within 0.05 points.
 */
export const ARROW_SLOPE = 1.07;
export const ARROW_TIP_RADIUS = 3.25;
export const ARROW_FOOT_RADIUS = 7.5;

/**
 * The arrow in a box `ARROW.width` wide and `ARROW.height + 1` tall, pointing up: the box runs
 * one point into the card so no seam shows where they meet. `rim` is the stroke along its two
 * sides and tip, left off the base; `shape` is the same outline closed along the box's bottom.
 */
export function arrowOutline(): { shape: string; rim: string } {
  const s = ARROW_SLOPE;
  const rt = ARROW_TIP_RADIUS;
  const rf = ARROW_FOOT_RADIUS;
  const { width, height } = ARROW;
  const slant = Math.sqrt(1 + s * s);
  const half = width / 2;
  // Where the straight sides would meet the base if the feet weren't rounded, which puts the
  // rounded tip exactly `height` up. The feet then end a hair inside the box's width.
  const b = (height + rt * (slant - 1)) / s;
  const start = half - (b + (rf * (slant - 1)) / s);
  // The feet: a circle of radius rf on the base, tangent to the side, from the base to the side.
  const footX = start + (rf * s) / slant;
  const footY = height - (rf - rf / slant);
  // The tip: a circle of radius rt tangent to both sides.
  const cosine = 1 / slant;
  const sine = s / slant;
  const centre = height - b * s + rt / cosine;
  const tipX = rt * sine;
  const tipY = centre - rt * cosine;
  const n = (value: number) => +value.toFixed(3);
  const rim =
    `M${n(start)} ${n(height)} A${rf} ${rf} 0 0 0 ${n(footX)} ${n(footY)} L${n(half - tipX)} ${n(tipY)} ` +
    `A${rt} ${rt} 0 0 1 ${n(half + tipX)} ${n(tipY)} L${n(width - footX)} ${n(footY)} A${rf} ${rf} 0 0 0 ${n(width - start)} ${n(height)}`;
  return { rim, shape: `M${n(start)} ${n(height + 1)} L${rim.slice(1)} L${n(width - start)} ${n(height + 1)} Z` };
}
