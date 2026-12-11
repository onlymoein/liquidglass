import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { DatePicker } from "../src";
import { OVERLAP_TALL, TIME_TAIL, placeCalendar } from "../src/internal/calendar";
import { clockOf, hourOfDay, hourOnWheel } from "../src/internal/clock";

const dialog = () => document.querySelector("dialog")!;
const wheel = (name: string) => screen.getByRole("spinbutton", { name }) as HTMLElement;

// 26 November 2026, 9:41 in the morning, and 12 seconds.
const picked = new Date(2026, 10, 26, 9, 41, 12);

afterEach(() => vi.useRealTimers());

test("shows the time on a 38-point capsule that opens three wheels", () => {
  render(<DatePicker mode="time" locale="en-US" defaultValue={picked} aria-label="Alarm" />);
  const trigger = screen.getByRole("button", { name: /^Alarm, 9:41\sAM$/ });
  expect(trigger.hasAttribute("data-tall")).toBe(true);
  expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
  expect(dialog().hasAttribute("open")).toBe(false);
  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(trigger.hasAttribute("data-open")).toBe(true);
  expect(dialog().hasAttribute("open")).toBe(true);
  expect(document.querySelector(".lg-date-card")!.getAttribute("data-panel")).toBe("time");
  expect(document.querySelector(".lg-date-grid")).toBeNull();
  expect(wheel("Hour").getAttribute("aria-valuetext")).toBe("9");
  expect(wheel("Minute").getAttribute("aria-valuetext")).toBe("41");
  expect(wheel("AM/PM").getAttribute("aria-valuetext")).toBe("AM");
  // The hours and minutes are laid out three times so they can loop; the morning and afternoon once.
  expect(wheel("Hour").children).toHaveLength(36);
  expect(wheel("Minute").children).toHaveLength(180);
  expect(wheel("AM/PM").children).toHaveLength(2);
  expect(wheel("Hour").children[12]!.textContent).toBe("1");
});

test("the minute wheel's keys change the minutes, loop at the ends, and keep the day and hour", () => {
  const onValueChange = vi.fn();
  render(<DatePicker mode="time" locale="en-US" defaultValue={picked} defaultOpen onValueChange={onValueChange} />);
  fireEvent.keyDown(wheel("Minute"), { key: "ArrowDown" });
  // Seconds go back to zero, as a time picked from the wheels has none.
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 9, 42));
  expect(wheel("Minute").getAttribute("aria-valuetext")).toBe("42");
  fireEvent.keyDown(wheel("Minute"), { key: "PageUp" });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 9, 32));
  fireEvent.keyDown(wheel("Minute"), { key: "End" });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 9, 59));
  fireEvent.keyDown(wheel("Minute"), { key: "ArrowDown" });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 9, 0));
  fireEvent.keyDown(wheel("Minute"), { key: "ArrowUp" });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 9, 59));
  fireEvent.keyDown(wheel("Minute"), { key: "x" });
  expect(onValueChange).toHaveBeenCalledTimes(5);
});

test("the hour wheel keeps the morning or afternoon, and 12 in the morning is midnight", () => {
  const onValueChange = vi.fn();
  render(<DatePicker mode="time" locale="en-US" defaultValue={picked} defaultOpen onValueChange={onValueChange} />);
  fireEvent.keyDown(wheel("Hour"), { key: "End" });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 0, 41));
  fireEvent.keyDown(wheel("AM/PM"), { key: "ArrowDown" });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 12, 41));
  fireEvent.keyDown(wheel("Hour"), { key: "Home" });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 13, 41));
  // The afternoon and the morning don't loop into each other.
  fireEvent.keyDown(wheel("AM/PM"), { key: "ArrowDown" });
  expect(onValueChange).toHaveBeenCalledTimes(3);
  fireEvent.keyDown(wheel("AM/PM"), { key: "ArrowUp" });
  expect(wheel("AM/PM").getAttribute("aria-valuetext")).toBe("AM");
});

test("a wheel that comes to rest on another row chooses it", () => {
  vi.useFakeTimers();
  const onValueChange = vi.fn();
  render(<DatePicker mode="time" locale="en-US" defaultValue={picked} defaultOpen onValueChange={onValueChange} />);
  const minutes = wheel("Minute");
  // The 41st minute in the middle of three copies: row 101, 32.2 points each.
  Object.defineProperty(minutes, "scrollTop", { configurable: true, writable: true, value: 101 * 32.2 });
  minutes.scrollTop = 103 * 32.2;
  fireEvent.scroll(minutes);
  act(() => {
    vi.advanceTimersByTime(50);
  });
  expect(onValueChange).not.toHaveBeenCalled();
  act(() => {
    vi.advanceTimersByTime(100);
  });
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 10, 26, 9, 43));
  // Past the end of the middle copy it's put back inside it, without a change of minute.
  minutes.scrollTop = 125 * 32.2;
  fireEvent.scroll(minutes);
  act(() => {
    vi.advanceTimersByTime(150);
  });
  expect(minutes.scrollTop).toBeCloseTo(65 * 32.2);
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 9, 5));
});

test("a click on a row turns the wheel to it, and a mouse takes hold of the wheel only once it drags", () => {
  render(<DatePicker mode="time" locale="en-US" defaultValue={picked} defaultOpen />);
  const periods = wheel("AM/PM");
  const capture = vi.fn();
  const scrollTo = vi.fn();
  Object.assign(periods, { setPointerCapture: capture, scrollTo });
  const mouse = (clientY: number) => ({ pointerType: "mouse", pointerId: 7, button: 0, clientY });
  // A press that hardly moves isn't a drag: the pointer isn't captured, so the click reaches the row.
  fireEvent.pointerDown(periods, mouse(100));
  fireEvent.pointerMove(periods, mouse(102));
  fireEvent.pointerUp(periods, mouse(102));
  expect(capture).not.toHaveBeenCalled();
  expect(scrollTo).not.toHaveBeenCalled();
  fireEvent.click(periods.children[1]!);
  expect(scrollTo).toHaveBeenLastCalledWith({ top: 32.2, behavior: "smooth" });
  // Moving on does take hold, and letting go turns the wheel to the nearest row.
  fireEvent.pointerDown(periods, mouse(100));
  fireEvent.pointerMove(periods, mouse(90));
  expect(capture).toHaveBeenCalledWith(7);
  expect(periods.style.scrollSnapType).toBe("none");
  fireEvent.pointerUp(periods, mouse(90));
  expect(periods.style.scrollSnapType).toBe("");
  expect(scrollTo).toHaveBeenCalledTimes(2);
});

test("a 24-hour clock has two wheels, with the hours from 0", () => {
  const onValueChange = vi.fn();
  render(<DatePicker mode="time" locale="de-DE" defaultValue={new Date(2026, 10, 26, 15, 7)} defaultOpen onValueChange={onValueChange} />);
  expect(screen.queryByRole("spinbutton", { name: "AM/PM" })).toBeNull();
  expect(wheel("Hour").getAttribute("aria-valuetext")).toBe("15");
  expect(wheel("Hour").children).toHaveLength(72);
  expect(wheel("Hour").children[0]!.textContent).toBe("00");
  expect(wheel("Minute").getAttribute("aria-valuetext")).toBe("07");
  fireEvent.keyDown(wheel("Hour"), { key: "ArrowDown" });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 26, 16, 7));
  expect(screen.getByRole("button", { name: "16:07" })).toBeTruthy();
});

test("with both, two capsules open the calendar and the wheels, one at a time", () => {
  render(<DatePicker mode="dateAndTime" locale="en-US" defaultValue={picked} aria-label="Pickup" />);
  const date = screen.getByRole("button", { name: "Pickup, Nov 26, 2026" });
  const time = screen.getByRole("button", { name: /^Pickup, 9:41\sAM$/ });
  expect(date.hasAttribute("data-tall") && time.hasAttribute("data-tall")).toBe(true);
  expect(date.parentElement).toBe(time.parentElement);
  fireEvent.click(time);
  expect(time.getAttribute("aria-expanded")).toBe("true");
  expect(date.getAttribute("aria-expanded")).toBe("false");
  expect(document.querySelector(".lg-time-wheels")).not.toBeNull();
  expect(document.querySelector(".lg-date-grid")).toBeNull();
  // Tapping a capsule with something open closes it, whichever it is.
  fireEvent.click(date);
  expect(dialog().dataset.phase).toBe("leaving");
});

test("with both, the date capsule opens the calendar and picking a day keeps the time", () => {
  const onValueChange = vi.fn();
  render(<DatePicker mode="dateAndTime" locale="en-US" defaultValue={picked} onValueChange={onValueChange} />);
  fireEvent.click(screen.getByRole("button", { name: "Nov 26, 2026" }));
  expect(document.querySelector(".lg-time-wheels")).toBeNull();
  fireEvent.click(screen.getByLabelText("Tuesday, November 3, 2026"));
  expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 10, 3, 9, 41, 12));
});

test("a day isn't touched by choosing a time, and the arrow keys of the calendar aren't taken", () => {
  render(<DatePicker mode="time" locale="en-US" defaultValue={picked} defaultOpen />);
  fireEvent.keyDown(dialog(), { key: "ArrowDown" });
  expect(wheel("Minute").getAttribute("aria-valuetext")).toBe("41");
});

test("sends the date, the time or both in a form", () => {
  const field = (name: string) => (document.querySelector(`input[name="${name}"]`) as HTMLInputElement).value;
  render(
    <>
      <DatePicker name="day" defaultValue={picked} />
      <DatePicker name="clock" mode="time" defaultValue={new Date(2026, 10, 26, 9, 5)} />
      <DatePicker name="both" mode="dateAndTime" defaultValue={new Date(2026, 10, 26, 21, 5)} />
    </>,
  );
  expect(field("day")).toBe("2026-11-26");
  expect(field("clock")).toBe("09:05");
  expect(field("both")).toBe("2026-11-26T21:05");
});

test("reads a locale's clock, and turns the hours between the wheel and the day", () => {
  expect(clockOf("en-US")).toMatchObject({ twelve: true, am: "AM", pm: "PM" });
  expect(clockOf("de-DE").twelve).toBe(false);
  const hours = Array.from({ length: 24 }, (_, hour) => hour);
  for (const hour of hours) expect(hourOfDay(hourOnWheel(hour, true), hour >= 12, true)).toBe(hour);
  for (const hour of hours) expect(hourOfDay(hourOnWheel(hour, false), false, false)).toBe(hour);
  expect([0, 12, 13, 23].map((hour) => hourOnWheel(hour, true))).toEqual([12, 12, 1, 11]);
});

test("the wheels sit 13 points into their capsule, and follow its trailing edge on a phone", () => {
  const phone = { width: 402, height: 874 };
  const card = { width: 232, height: 204 };
  const capsule = (left: number, top: number) => ({ left, top, width: 87, height: 38 });
  const options = { overlap: OVERLAP_TALL, tail: TIME_TAIL };
  // Measured on iOS 27.2: capsules at 157.7, 223.3 and 295 put the wheels at 16, 29 and 100.7.
  expect(placeCalendar(capsule(157.7, 432), card, phone, false, options).left).toBe(16);
  expect(placeCalendar(capsule(223.3, 432), card, phone, false, options).left).toBeCloseTo(29, 0);
  expect(placeCalendar(capsule(295, 432), card, phone, false, options).left).toBeCloseTo(100.7, 0);
  expect(placeCalendar(capsule(157.7, 432), card, phone, false, options).top).toBeCloseTo(457);
  // They open below a capsule 432 points down the screen, and above one 442 down.
  expect(placeCalendar(capsule(157.7, 432), card, phone, false, options).side).toBe("bottom");
  expect(placeCalendar(capsule(157.7, 442), card, phone, false, options).side).toBe("top");
  expect(placeCalendar(capsule(157.7, 442), card, phone, false, options).top + card.height).toBeCloseTo(455);
  // Opening upward from a capsule low on the screen, they cover the same 13 points.
  const low = placeCalendar(capsule(157.7, 742), card, phone, false, options);
  expect(low.side).toBe("top");
  expect(low.top + card.height).toBeCloseTo(742 + 13);
  // Mirrored for right-to-left, and kept inside the screen's side.
  expect(placeCalendar(capsule(20, 432), card, phone, true, options).left).toBeCloseTo(20 + TIME_TAIL);
  expect(placeCalendar(capsule(380, 432), card, phone, false, options).left).toBe(402 - 16 - 232);
});

test("changing mode while open places the card again, by the capsule of the new mode", () => {
  const rects = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const time = this.classList.contains("lg-date-trigger") && /AM|PM/.test(this.textContent ?? "");
    return { left: time ? 300 : 40, top: 100, width: 87, height: 38, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} } as DOMRect;
  });
  const size = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(232);
  const high = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(204);
  try {
    const { rerender } = render(<DatePicker mode="date" locale="en-US" defaultValue={picked} open onOpenChange={() => {}} />);
    const card = document.querySelector<HTMLElement>(".lg-date-card")!;
    const before = card.style.left;
    rerender(<DatePicker mode="time" locale="en-US" defaultValue={picked} open onOpenChange={() => {}} />);
    const phone = { width: innerWidth, height: innerHeight };
    const at = placeCalendar({ left: 300, top: 100, width: 87, height: 38 }, { width: 232, height: 204 }, phone, false, { overlap: OVERLAP_TALL, tail: TIME_TAIL });
    expect(card.style.left).toBe(`${at.left}px`);
    expect(card.style.top).toBe(`${at.top}px`);
    expect(card.style.left).not.toBe(before);
  } finally {
    rects.mockRestore();
    size.mockRestore();
    high.mockRestore();
  }
});
