import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { SearchField } from "../src";

test("reports typing", () => {
  const onValueChange = vi.fn();
  render(<SearchField aria-label="Search docs" onValueChange={onValueChange} />);
  fireEvent.change(screen.getByRole("searchbox", { name: "Search docs" }), { target: { value: "glass" } });
  expect(onValueChange).toHaveBeenLastCalledWith("glass");
});

test("clears and keeps focus", () => {
  render(<SearchField aria-label="Search docs" defaultValue="glass" />);
  const input = screen.getByRole("searchbox") as HTMLInputElement;

  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(input.value).toBe("");
  expect(document.activeElement).toBe(input);
  expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
});

test("hides the clear button while disabled", () => {
  render(<SearchField aria-label="Search docs" value="glass" disabled />);
  expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
});

test("takes a custom icon", () => {
  render(<SearchField aria-label="Search docs" icon={<svg data-testid="custom" />} />);
  expect(screen.getByTestId("custom")).toBeTruthy();
});

test("draws iOS 27's search field: 17-point medium text, the magnifier 12 points in, a filled clear circle", () => {
  render(<SearchField aria-label="Search docs" defaultValue="glass" />);
  const css = document.querySelector('style[data-liquidglass="input"]')!.textContent!;
  expect(css).toMatch(/\.lg-input input\s*\{[^}]*font-size:\s*17px/);
  expect(css).toMatch(/\.lg-input input\[type="search"\]\s*\{[^}]*font-weight:\s*500/);
  expect(css).toMatch(/\.lg-input:has\(> \.lg-input-icon\)\s*\{[^}]*padding-left:\s*12px/);
  expect(css).toMatch(/\.lg-input-icon\s*\{[^}]*width:\s*20\.667px;[^}]*height:\s*19\.333px;[^}]*color:\s*var\(--lg-foreground\)/);
  expect(css).toMatch(/\.lg-input-clear svg\s*\{[^}]*width:\s*20px/);
  expect(css).toMatch(/\.lg-input input::placeholder\s*\{[^}]*color:\s*var\(--lg-placeholder\)/);
  // The cross is cut out of the circle, so the glass shows through it as on iOS.
  const clear = screen.getByRole("button", { name: "Clear" }).querySelector("svg")!;
  expect(clear.getAttribute("fill-rule")).toBe("evenodd");
  expect(clear.getAttribute("aria-hidden")).toBe("true");
});

test("placement=\"toolbar\" is the 48-point field iOS floats in the bottom toolbar, as wide as the bar", () => {
  const { container } = render(<SearchField aria-label="Search docs" placement="toolbar" />);
  const field = container.querySelector(".lg-input")!;
  expect(field.getAttribute("data-placement")).toBe("toolbar");
  const css = document.querySelector('style[data-liquidglass="input"]')!.textContent!;
  expect(css).toMatch(/\.lg-input\[data-placement="toolbar"\]\s*\{[^}]*max-width:\s*none;[^}]*height:\s*48px;[^}]*border-radius:\s*24px/);
  expect(css).toMatch(/\.lg-input\[data-placement="toolbar"\]\s*\{[^}]*gap:\s*8px/);
  expect(css).toMatch(/\.lg-input\[data-placement="toolbar"\] \.lg-input-clear\s*\{[^}]*margin-right:\s*-9px/);
  // The default stays the 44-point field.
  expect(css).toMatch(/\.lg-input\s*\{[^}]*height:\s*44px;[^}]*border-radius:\s*22px/);
});

test("the default field carries no placement mark", () => {
  const { container } = render(<SearchField aria-label="Search docs" />);
  expect(container.querySelector(".lg-input")!.hasAttribute("data-placement")).toBe(false);
});
