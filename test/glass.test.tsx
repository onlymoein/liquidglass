import { render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

import { Button, Glass } from "../src";

afterEach(() => {
  vi.restoreAllMocks();
});

const browse = (userAgent: string) => vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
// jsdom has no layout; place the marked backdrop at (x, y) and everything else at the origin.
const place = (x: number, y: number) =>
  vi
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: Element) {
      return this.hasAttribute("data-liquidglass-backdrop") ? new DOMRect(x, y, 100, 100) : new DOMRect(0, 0, 100, 100);
    });
const safari = "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15";
const firefox = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.0; rv:133.0) Gecko/20100101 Firefox/133.0";
const chrome = "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";

test("renders a glass surface and forwards its ref", () => {
  const ref = createRef<HTMLDivElement>();
  render(<Glass ref={ref} className="card" data-testid="glass" />);
  expect(ref.current?.className).toBe("lg-glass card");
});

test("refracts a copy of the marked backdrop where the live one can't be filtered", () => {
  browse(firefox);
  place(20, 20);
  render(
    <div>
      <p data-liquidglass-backdrop id="wallpaper">
        Behind
      </p>
      <Glass data-testid="glass">On top</Glass>
      <Button>Continue</Button>
    </div>,
  );
  for (const glass of [screen.getByTestId("glass"), screen.getByRole("button", { name: "Continue" })]) {
    expect(glass.hasAttribute("data-copy")).toBe(true);
    const copy = glass.previousElementSibling;
    expect(copy?.className).toBe("lg-glass-copy");
    expect(copy?.textContent).toBe("Behind");
    expect(copy?.getAttribute("aria-hidden")).toBe("true");
    expect(copy?.hasAttribute("inert")).toBe(true);
    expect(copy?.querySelector("[id], [data-liquidglass-backdrop]")).toBeNull();
  }
  expect(screen.getByText("On top")).toBeTruthy();
});

test("keeps Safari on the live backdrop, where a copy couldn't be bent", () => {
  browse(safari);
  place(20, 20);
  render(
    <div>
      <p data-liquidglass-backdrop>Behind</p>
      <Glass data-testid="glass" />
    </div>,
  );
  const glass = screen.getByTestId("glass");
  expect(glass.hasAttribute("data-copy")).toBe(false);
  expect(document.querySelector(".lg-glass-copy")).toBeNull();
});

test("restyles only what changed in the backdrop, and what's inside it", async () => {
  browse(firefox);
  place(20, 20);
  render(
    <div>
      <div data-liquidglass-backdrop>
        <span className="a">A</span>
        <span className="b">B</span>
      </div>
      <Glass data-testid="glass" />
    </div>,
  );
  await new Promise((resolve) => setTimeout(resolve, 50));
  const read = vi.spyOn(window, "getComputedStyle");
  document.querySelector<HTMLElement>(".a")!.dataset.state = "on";
  await new Promise((resolve) => setTimeout(resolve, 50));
  const readFor = read.mock.calls.map(([element]) => (element as Element).className);
  expect(readFor).toContain("a");
  expect(readFor).not.toContain("b");
  const copied = screen.getByTestId("glass").previousElementSibling!.querySelector(".a")!;
  expect(copied.getAttribute("data-state")).toBe("on");
});

const crowd = () => {
  browse(firefox);
  place(20, 20);
  render(
    <div>
      <style>{".group[data-on] .b { color: rgb(255, 0, 0); } .group[data-on='blue'] .b { color: rgb(0, 0, 255); }"}</style>
      <div data-liquidglass-backdrop>
        <div className="group">
          <span className="a">A</span>
          <span className="b">B</span>
        </div>
      </div>
      <Glass />
      <Glass />
      <Glass />
    </div>,
  );
  return () => [...document.querySelectorAll(".lg-glass-copy")].map((copy) => copy.querySelector<HTMLElement>(".b")!.style.color);
};
const red = "rgb(255, 0, 0)";

test("reads a change to the backdrop once for all the glass over it", async () => {
  const copied = crowd();
  await new Promise((resolve) => setTimeout(resolve, 50));
  // The clock stands still, so the frame has time for all of them however slow the machine.
  vi.spyOn(performance, "now").mockReturnValue(performance.now());
  const read = vi.spyOn(window, "getComputedStyle");
  document.querySelector<HTMLElement>(".group")!.dataset.on = "";
  await waitFor(() => expect(copied()).toEqual([red, red, red]));
  expect(read.mock.calls.filter(([element]) => (element as Element).className === "b")).toHaveLength(1);
});

test("follows a second change when the browser gives two frames the same time", async () => {
  // Firefox rounds frame times when it resists fingerprinting.
  vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((callback) => setTimeout(() => callback(1000), 5) as unknown as number);
  const copied = crowd();
  await new Promise((resolve) => setTimeout(resolve, 50));
  vi.spyOn(performance, "now").mockReturnValue(performance.now());
  const group = document.querySelector<HTMLElement>(".group")!;
  group.dataset.on = "";
  await waitFor(() => expect(copied()).toEqual([red, red, red]));
  group.dataset.on = "blue";
  const blue = "rgb(0, 0, 255)";
  await waitFor(() => expect(copied()).toEqual([blue, blue, blue]));
});

test("finishes restyling every copy when a frame has no time for it", async () => {
  const copied = crowd();
  await new Promise((resolve) => setTimeout(resolve, 50));
  // Every look at the clock finds the frame's time used up.
  let now = performance.now();
  vi.spyOn(performance, "now").mockImplementation(() => (now += 50));
  document.querySelector<HTMLElement>(".group")!.dataset.on = "";
  await waitFor(() => expect(copied()).toEqual([red, red, red]));
});

test("restyles the copy when a theme set further up changes", async () => {
  browse(firefox);
  place(20, 20);
  const style = document.createElement("style");
  style.textContent = '[data-theme="dark"] .label { color: rgb(255, 0, 0); }';
  document.head.append(style);
  const { container } = render(
    <div data-theme="light">
      <div data-liquidglass-backdrop>
        <span className="label">Behind</span>
      </div>
      <Glass data-testid="glass" />
    </div>,
  );
  const copied = () => screen.getByTestId("glass").previousElementSibling!.querySelector<HTMLElement>(".label")!;
  expect(copied().style.color).not.toBe("rgb(255, 0, 0)");

  (container.firstElementChild as HTMLElement).dataset.theme = "dark";
  // Restyled once, on the next frame.
  await waitFor(() => expect(copied().style.color).toBe("rgb(255, 0, 0)"));
  style.remove();
});

test("copies the marked backdrop again when its content changes", async () => {
  browse(firefox);
  place(20, 20);
  render(
    <div>
      <p data-liquidglass-backdrop>Before</p>
      <Glass data-testid="glass" />
    </div>,
  );
  document.querySelector("[data-liquidglass-backdrop]")!.textContent = "After";
  await waitFor(() => expect(screen.getByTestId("glass").previousElementSibling?.textContent).toBe("After"));
});

test("ignores marked content that isn't behind the glass", () => {
  browse(firefox);
  place(500, 500);
  render(
    <div>
      <p data-liquidglass-backdrop>Elsewhere</p>
      <Glass data-testid="glass" />
    </div>,
  );
  expect(screen.getByTestId("glass").hasAttribute("data-copy")).toBe(false);
});

test("ignores the part of marked content hidden by a scroller", () => {
  browse(firefox);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.hasAttribute("data-liquidglass-backdrop")) return new DOMRect(0, 0, 1000, 1000);
    if ((this as HTMLElement).dataset.testid === "scroller") return new DOMRect(0, 0, 100, 100);
    return new DOMRect(0, 400, 100, 40);
  });
  render(
    <div>
      <div data-testid="scroller" style={{ overflow: "auto" }}>
        <p data-liquidglass-backdrop>Wallpaper</p>
      </div>
      <Glass data-testid="glass" />
    </div>,
  );
  expect(screen.getByTestId("glass").hasAttribute("data-copy")).toBe(false);
});

test("keeps the blur where there's no marked backdrop nearby", () => {
  browse(firefox);
  render(<Glass data-testid="glass" />);
  expect(screen.getByTestId("glass").hasAttribute("data-copy")).toBe(false);
});

test("filters the live backdrop in Chromium instead of copying", () => {
  browse(chrome);
  place(20, 20);
  render(
    <div>
      <p data-liquidglass-backdrop>Behind</p>
      <Glass data-testid="glass" />
    </div>,
  );
  expect(screen.getByTestId("glass").hasAttribute("data-copy")).toBe(false);
});
