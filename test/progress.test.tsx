import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Progress, Spinner } from "../src";

test("reports how far along it is, kept between 0 and 1", () => {
  const { rerender } = render(<Progress aria-label="Upload" value={0.25} />);
  expect(screen.getByRole("progressbar", { name: "Upload" }).getAttribute("aria-valuenow")).toBe("0.25");
  rerender(<Progress aria-label="Upload" value={3} />);
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("1");
});

test("a spinner has eight blades and says it's loading", () => {
  render(<Spinner />);
  expect(screen.getByRole("status", { name: "Loading" }).querySelectorAll("i")).toHaveLength(8);
});

test("a value that isn't a number reads as empty rather than as NaN", () => {
  render(<Progress aria-label="Upload" value={Number.NaN} />);
  const bar = screen.getByRole("progressbar", { name: "Upload" });
  expect(bar.getAttribute("aria-valuenow")).toBe("0");
  expect(bar.style.getPropertyValue("--lg-progress")).toBe("0");
});

// iOS 27.2's ProgressView: the fill is a capsule as wide as the value, never under 8pt, and
// gone at 0; the track is the system fill, not the library's lighter one.
test("draws iOS's capsule fill, with an 8pt floor, and hides it at zero", () => {
  render(<Progress aria-label="Upload" value={0.01} />);
  const css = document.querySelector('style[data-liquidglass="progress"]')!.textContent!;
  expect(css).toContain("width: max(8px, calc(var(--lg-progress) * 100%))");
  expect(css).toContain('.lg-progress[aria-valuenow="0"] .lg-progress-fill');
  expect(css).toContain("background: var(--lg-progress-track)");
  const base = document.querySelector('style[data-liquidglass="base"]')!.textContent!;
  expect(base).toContain("--lg-progress-track: rgb(120 120 128 / 0.2)");
  expect(base).toContain("--lg-progress-track: rgb(120 120 128 / 0.36)");
});
