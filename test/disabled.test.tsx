import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Button, Input, Menu, SearchField, SegmentedControl, Stepper, Switch } from "../src";

/** What the stylesheet's rules outside media queries give an element, in the order they're written. */
function declared(element: Element, property: string): string[] {
  return [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules])
    .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && !rule.selectorText.includes("::"))
    .filter((rule) => element.matches(rule.selectorText))
    .map((rule) => rule.style.getPropertyValue(property))
    .filter(Boolean);
}

test("a disabled button keeps its glass and greys its label, whatever its tint", () => {
  render(
    <>
      <Button disabled>Save</Button>
      <Button destructive disabled>Delete</Button>
      <Button tint="#ff8d28" disabled>Order</Button>
    </>,
  );
  for (const button of screen.getAllByRole("button")) {
    expect(declared(button, "opacity")).toEqual([]);
    expect(declared(button, "color").at(-1)).toBe("var(--lg-disabled-ink)");
  }
});

test("a disabled filled button gives up its fill for a grey over the glass", () => {
  render(
    <>
      <Button variant="filled">Send</Button>
      <Button variant="filled" disabled>Sent</Button>
    </>,
  );
  const on = screen.getByRole("button", { name: "Send" });
  const off = screen.getByRole("button", { name: "Sent" });
  expect(declared(on, "--lg-button-fill")).toHaveLength(1);
  expect(declared(off, "--lg-button-fill")).toEqual([]);
  expect(declared(off, "background-color").at(-1)).toBe("var(--lg-glass)");
  expect(declared(off, "background-image").at(-1)).toContain("var(--lg-disabled-fill)");
  expect(declared(on, "background-image")).toEqual([]);
});

test("a disabled switch is at half strength", () => {
  render(<Switch aria-label="Roaming" disabled />);
  expect(declared(screen.getByRole("switch"), "opacity")).toEqual(["0.5"]);
});

test("one disabled segment is faint, and a control with no choice left fades whole", () => {
  const items = (both: boolean) => [
    { value: "a", label: "One", disabled: both },
    { value: "b", label: "Two", disabled: true },
  ];
  render(<SegmentedControl aria-label="Some" items={items(false)} />);
  render(<SegmentedControl aria-label="None" items={items(true)} />);
  const some = screen.getByRole("radiogroup", { name: "Some" });
  const none = screen.getByRole("radiogroup", { name: "None" });
  expect(declared(some, "opacity")).toEqual([]);
  expect(declared(some.querySelectorAll(".lg-segment")[1]!, "opacity").at(-1)).toBe("0.2");
  expect(declared(none, "opacity")).toEqual(["0.5"]);
  expect(declared(none.querySelectorAll(".lg-segment")[1]!, "opacity").at(-1)).toBe("1");
});

test("a stepper's spent end takes the tertiary ink", () => {
  render(<Stepper aria-label="Count" value={0} min={0} />);
  const less = screen.getByRole("button", { name: "Decrease" });
  expect(declared(less, "color").at(-1)).toBe("var(--lg-tertiary)");
  expect(declared(less, "opacity")).toEqual([]);
});

test("a disabled text field is not faded: iOS draws it like any other", () => {
  render(
    <>
      <Input aria-label="Name" disabled />
      <SearchField aria-label="Search" defaultValue="glass" disabled />
    </>,
  );
  for (const input of [screen.getByRole("textbox", { name: "Name" }), screen.getByRole("searchbox", { name: "Search" })]) {
    expect((input as HTMLInputElement).disabled).toBe(true);
    expect(declared(input.closest(".lg-input")!, "opacity")).toEqual([]);
    // Safari fades a disabled input itself unless told not to.
    expect(declared(input, "opacity")).toEqual(["1"]);
  }
});

test("a disabled menu row greys its ink, destructive or not, and doesn't fade", () => {
  render(
    <Menu
      aria-label="Options"
      items={[
        { label: "Pin" },
        { label: "Rename", disabled: true },
        { label: "Delete", destructive: true, disabled: true },
        { label: "Share", disabled: true, icon: <img alt="" src="share.png" /> },
      ]}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Options" }));
  const row = (name: string) => screen.getByRole("menuitem", { name });
  for (const name of ["Rename", "Delete", "Share"]) {
    expect(declared(row(name), "opacity")).toEqual([]);
    expect(declared(row(name), "color").at(-1)).toBe("var(--lg-disabled-ink)");
  }
  expect(declared(row("Pin"), "color").at(-1)).toBe("inherit");
  expect(declared(row("Share").querySelector("img")!, "opacity")).toEqual(["0.35"]);
});

test("a disabled menu row fades an SVG icon that brings its own colour, and leaves a currentColor one", () => {
  render(
    <Menu
      aria-label="Options"
      items={[
        {
          label: "Own fill",
          disabled: true,
          icon: (
            <svg viewBox="0 0 24 24">
              <path fill="#ff3b30" d="M0 0h24v24H0z" />
            </svg>
          ),
        },
        {
          label: "Own stroke",
          disabled: true,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="#0a84ff">
              <path d="M0 0h24v24" />
            </svg>
          ),
        },
        {
          label: "Styled",
          disabled: true,
          icon: (
            <svg viewBox="0 0 24 24">
              <path style={{ fill: "red" }} d="M0 0h24v24H0z" />
            </svg>
          ),
        },
        {
          label: "Ink",
          disabled: true,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M0 0h24v24" />
            </svg>
          ),
        },
      ]}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Options" }));
  const icon = (name: string) => screen.getByRole("menuitem", { name }).querySelector("svg")!;
  expect(declared(icon("Own fill").querySelector("path")!, "opacity")).toEqual(["0.35"]);
  expect(declared(icon("Own stroke"), "opacity")).toEqual(["0.35"]);
  expect(declared(icon("Styled").querySelector("path")!, "opacity")).toEqual(["0.35"]);
  // Drawn in currentColor, it already takes the grey ink: no second fade.
  expect(declared(icon("Ink"), "opacity")).toEqual([]);
  expect(declared(icon("Ink").querySelector("path")!, "opacity")).toEqual([]);
});
