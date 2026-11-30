import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { PageControl } from "../src";
import { pageWindow } from "../src/page-control";

test("marks the current page and moves on click", () => {
  const onValueChange = vi.fn();
  render(<PageControl aria-label="Photos" count={3} defaultValue={1} onValueChange={onValueChange} />);
  expect(screen.getByRole("button", { name: "Page 2 of 3" }).getAttribute("aria-current")).toBe("page");
  fireEvent.click(screen.getByRole("button", { name: "Page 3 of 3" }));
  expect(onValueChange).toHaveBeenCalledWith(2);
  expect(screen.getByRole("button", { name: "Page 3 of 3" }).getAttribute("aria-current")).toBe("page");
});

test("arrow keys, Home and End stay within the pages", () => {
  const onValueChange = vi.fn();
  render(<PageControl count={3} value={0} onValueChange={onValueChange} />);
  const first = screen.getByRole("button", { name: "Page 1 of 3" });
  fireEvent.keyDown(first, { key: "ArrowLeft" });
  expect(onValueChange).not.toHaveBeenCalled();
  fireEvent.keyDown(first, { key: "ArrowRight" });
  expect(onValueChange).toHaveBeenLastCalledWith(1);
  fireEvent.keyDown(first, { key: "End" });
  expect(onValueChange).toHaveBeenLastCalledWith(2);
});

test("renders without glass", () => {
  const { container } = render(<PageControl count={2} glass={false} />);
  expect(container.querySelector(".lg-glass")).toBeNull();
});

test("arrow keys move focus to the new page's dot", () => {
  render(<PageControl aria-label="Photos" count={3} defaultValue={0} />);
  fireEvent.keyDown(screen.getByRole("button", { name: "Page 1 of 3" }), { key: "ArrowRight" });
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 2 of 3" }));
  fireEvent.keyDown(document.activeElement!, { key: "End" });
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 3 of 3" }));
});

test("the label is on a group that holds the dots, glass or not", () => {
  for (const glass of [true, false]) {
    const { unmount } = render(<PageControl aria-label="Photos" count={2} glass={glass} />);
    const group = screen.getByRole("group", { name: "Photos" });
    expect(group.querySelectorAll("button")).toHaveLength(2);
    unmount();
  }
});

const shown = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>(".lg-page-dot")]
    .filter((dot) => dot.style.getPropertyValue("--lg-dot-scale") !== "0")
    .map((dot) => [Number(dot.dataset.page), Number(dot.style.getPropertyValue("--lg-dot-scale"))]);

test("eight pages or fewer show every dot at full size", () => {
  const { container } = render(<PageControl count={8} value={7} />);
  expect(shown(container)).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map((page) => [page, 1]));
  expect(container.querySelector("[aria-hidden]")).toBeNull();
});

test("past eight pages, eight dots show and the two at a hidden end shrink, as on iOS 27", () => {
  const start = render(<PageControl count={30} value={0} />);
  expect(shown(start.container)).toEqual([[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 0.759], [7, 0.446]]);
  start.unmount();
  // iOS 27.2 puts page 16 of 30 on the sixth dot, with pages hidden either side.
  const middle = render(<PageControl count={30} value={15} />);
  expect(shown(middle.container)).toEqual([[10, 0.446], [11, 0.759], [12, 1], [13, 1], [14, 1], [15, 1], [16, 0.759], [17, 0.446]]);
  middle.unmount();
  const end = render(<PageControl count={30} value={29} />);
  expect(shown(end.container)).toEqual([[22, 0.446], [23, 0.759], [24, 1], [25, 1], [26, 1], [27, 1], [28, 1], [29, 1]]);
});

test("the window holds still while you page inside it and moves only as far as it must", () => {
  expect(pageWindow(5, 4, 0)).toBe(0);
  expect(pageWindow(30, 5, 0)).toBe(0);
  expect(pageWindow(30, 6, 0)).toBe(1);
  expect(pageWindow(30, 12, 10)).toBe(10);
  expect(pageWindow(30, 11, 10)).toBe(9);
  expect(pageWindow(30, 2, 10)).toBe(0);
  expect(pageWindow(30, 26, 10)).toBe(21);
  expect(pageWindow(30, 29, 10)).toBe(22);
  expect(pageWindow(30, 24, 22)).toBe(22);
  expect(pageWindow(10, 4, 50)).toBe(2);
});

test("dots out of view are hidden from assistive tech and can't be focused", () => {
  const { container } = render(<PageControl count={30} value={15} />);
  const hidden = [...container.querySelectorAll<HTMLElement>(".lg-page-dot[aria-hidden]")].map((dot) => Number(dot.dataset.page));
  expect(hidden).toEqual([8, 9, 18, 19]);
  for (const page of hidden) expect(container.querySelector(`[data-page="${page}"]`)!.getAttribute("tabindex")).toBe("-1");
});

test("End on a long control focuses the last page once its dot is drawn", async () => {
  render(<PageControl aria-label="Photos" count={30} defaultValue={0} />);
  fireEvent.keyDown(screen.getByRole("button", { name: "Page 1 of 30" }), { key: "End" });
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 30 of 30" }));
});

test("the frosted capsule is drawn unless glass is false", () => {
  const { container, rerender } = render(<PageControl count={3} />);
  expect(container.querySelector(".lg-page-control")!.hasAttribute("data-platter")).toBe(true);
  rerender(<PageControl count={3} glass={false} />);
  expect(container.querySelector(".lg-page-control")!.hasAttribute("data-platter")).toBe(false);
});

test("End keeps its focus waiting while a controlled owner takes a few frames to move the page", async () => {
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const onValueChange = vi.fn();
  const { rerender } = render(<PageControl aria-label="Photos" count={30} value={0} onValueChange={onValueChange} />);
  const first = screen.getByRole("button", { name: "Page 1 of 30" });
  first.focus();
  fireEvent.keyDown(first, { key: "End" });
  expect(onValueChange).toHaveBeenLastCalledWith(29);
  await frame();
  await frame();
  expect(document.activeElement).toBe(first);
  rerender(<PageControl aria-label="Photos" count={30} value={29} onValueChange={onValueChange} />);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 30 of 30" }));
});

test("a page drawn late doesn't take focus that has moved elsewhere", () => {
  const { rerender } = render(
    <>
      <PageControl aria-label="Photos" count={30} value={0} />
      <button type="button">Elsewhere</button>
    </>,
  );
  fireEvent.keyDown(screen.getByRole("button", { name: "Page 1 of 30" }), { key: "End" });
  const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
  elsewhere.focus();
  rerender(
    <>
      <PageControl aria-label="Photos" count={30} value={29} />
      <button type="button">Elsewhere</button>
    </>,
  );
  expect(document.activeElement).toBe(elsewhere);
});

test("the capsule follows --lg-transparency and turns solid for Reduce Transparency and Increase Contrast", () => {
  render(<PageControl count={3} />);
  const css = document.querySelector('style[data-liquidglass="page-control"]')!.textContent!;
  expect(css).toMatch(/\.lg-page-control\s*\{[^}]*background:\s*color-mix\([^;]*var\(--lg-transparency, 0\.5\)[^;]*var\(--lg-thin-material\)/);
  expect(css).toMatch(
    /@media \(prefers-reduced-transparency: reduce\), \(prefers-contrast: more\)\s*\{\s*\.lg-page-control\[data-platter\]\s*\{[^}]*background:\s*var\(--lg-thin-opaque\);[^}]*backdrop-filter:\s*none/,
  );
  expect(css).toMatch(/@media \(prefers-contrast: more\)\s*\{\s*\.lg-page-control\[data-platter\]\s*\{[^}]*box-shadow/);
});
