import { useCallback, useEffect, useLayoutEffect, useRef, type JSX, type KeyboardEvent, type PointerEvent } from "react";

import { reducedMotion } from "./modal";

export interface WheelItem {
  value: number;
  label: string;
}

// The drum of iOS 27.2's time wheels, from the centres of the five rows of the minute wheel
// measured on an iPhone 17 simulator: 31.3 and 56.8 points above and below the chosen row,
// which a drum 74.8 points in radius with a row every 32.2 points of its curve puts there.
const PITCH = 32.2;
const RADIUS = 74.8;
// How tall and how opaque a row is, by how many rows it is from the middle. The first two rows
// are the measured ink; the rest runs them out.
const SCALE = [1, 0.83, 0.58, 0.36, 0.2];
const FADE = [1, 0.34, 0.17, 0.06, 0];
const REACH = SCALE.length - 1;
const SETTLE_MS = 100;
/** A looping wheel is laid out this many times and put back into the middle copy when it stops. */
const COPIES = 3;

const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const lerp = (table: readonly number[], at: number) => {
  const i = Math.min(table.length - 2, Math.floor(at));
  return table[i]! + (table[i + 1]! - table[i]!) * (at - i);
};

export interface TimeWheelProps {
  items: WheelItem[];
  value: number;
  /** Called once the wheel has come to rest on another row, and at once for a key. */
  onChange: (value: number) => void;
  label: string;
  /** Whether the last row is followed by the first, as the hours and minutes are. */
  loop?: boolean;
  /** Sets the text against the wheel's trailing side, as the hours are. */
  end?: boolean;
}

/**
 * One wheel of the time: rows on a drum you flick or drag that comes to rest on one. It's a
 * spin button for keyboards and screen readers: the arrow keys, Page Up and Down, Home and End
 * move it.
 */
export function TimeWheel({ items, value, onChange, label, loop = false, end = false }: TimeWheelProps): JSX.Element {
  const count = items.length;
  const copies = loop ? COPIES : 1;
  const index = Math.max(0, items.findIndex((item) => item.value === value));
  const wheelRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ items, index, loop, onChange });
  latest.current = { items, index, loop, onChange };
  const styled = useRef<[number, number]>([0, -1]);
  const frame = useRef(0);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const touching = useRef(false);
  const drag = useRef<{ y: number; top: number; id: number; moved: boolean } | null>(null);
  const placed = useRef(false);

  // Each row near the middle is set round the drum by how far it is from it: closer together,
  // flatter and fainter as it goes. Rows beyond the reach are out of sight and left as they were.
  const paint = useCallback(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const rows = wheel.children;
    const position = wheel.scrollTop / PITCH;
    const low = Math.max(0, Math.floor(position - REACH));
    const high = Math.min(rows.length - 1, Math.ceil(position + REACH));
    const [before, after] = styled.current;
    for (let i = before; i <= after; i++) {
      if (i >= low && i <= high) continue;
      const row = rows[i] as HTMLElement | undefined;
      if (row) row.style.transform = row.style.opacity = "";
    }
    for (let i = low; i <= high; i++) {
      const row = rows[i] as HTMLElement | undefined;
      if (!row) continue;
      const offset = i - position;
      const away = Math.min(Math.abs(offset), REACH);
      const turned = clamp((offset * PITCH) / RADIUS, -Math.PI / 2, Math.PI / 2);
      const y = RADIUS * Math.sin(turned) - offset * PITCH;
      row.style.transform = `translateY(${y.toFixed(2)}px) scaleY(${lerp(SCALE, away).toFixed(3)})`;
      row.style.opacity = lerp(FADE, away).toFixed(3);
    }
    styled.current = [low, high];
  }, []);

  const scrollTo = useCallback((top: number, smooth: boolean) => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    if (smooth && !reducedMotion() && typeof wheel.scrollTo === "function") wheel.scrollTo({ top, behavior: "smooth" });
    else wheel.scrollTop = top;
  }, []);

  // Chooses the row the wheel has come to rest on, and puts a looping wheel back in its middle copy.
  const settle = useCallback(() => {
    const wheel = wheelRef.current;
    if (!wheel || touching.current || drag.current) return;
    const { items: list, index: current, loop: looping, onChange: change } = latest.current;
    const size = list.length;
    let at = clamp(Math.round(wheel.scrollTop / PITCH), 0, size * (looping ? COPIES : 1) - 1);
    if (looping && (at < size || at >= 2 * size)) {
      const shift = at < size ? size : -size;
      wheel.scrollTop += shift * PITCH;
      at += shift;
    }
    const picked = list[at % size];
    if (picked && at % size !== current) change(picked.value);
  }, []);

  const later = useCallback(() => {
    clearTimeout(rest.current);
    rest.current = setTimeout(settle, SETTLE_MS);
  }, [settle]);

  // Brings the chosen row to the middle: at once the first time and for reduced motion, and
  // otherwise by turning there, by the shorter way round on a looping wheel.
  useLayout(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const first = !placed.current;
    const now = Math.round(wheel.scrollTop / PITCH);
    // The first time a looping wheel is put in its middle copy; after that in the nearest one.
    let target = loop ? count + index : index;
    if (loop && !first) for (let copy = 0; copy < COPIES; copy++) if (Math.abs(copy * count + index - now) < Math.abs(target - now)) target = copy * count + index;
    const top = target * PITCH;
    if (Math.abs(wheel.scrollTop - top) >= 1 && !touching.current && !drag.current) scrollTo(top, !first);
    paint();
    if (Math.abs(wheel.scrollTop - top) < 1) {
      placed.current = true;
      return;
    }
    // A wheel that isn't shown can't be scrolled, and the dialog it sits in is opened after this
    // runs: it's put in place again as soon as it has a size.
    if (!first || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => {
      if (!wheel.clientHeight) return;
      watch.disconnect();
      const { items: list, index: current, loop: looping } = latest.current;
      wheel.scrollTop = ((looping ? list.length : 0) + current) * PITCH;
      placed.current = true;
      paint();
    });
    watch.observe(wheel);
    return () => watch.disconnect();
  }, [index, count, loop, paint, scrollTo]);

  useEffect(
    () => () => {
      clearTimeout(rest.current);
      cancelAnimationFrame(frame.current);
    },
    [],
  );

  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    const page = Math.max(2, Math.round(count / 6));
    const step: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -page, PageDown: page };
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else if (event.key in step) next = loop ? (((index + step[event.key]!) % count) + count) % count : clamp(index + step[event.key]!, 0, count - 1);
    else return;
    event.preventDefault();
    if (next !== index) onChange(items[next]!.value);
  };

  // A mouse drags the wheel as a finger does, which a scroller of its own doesn't allow. The pointer
  // is only captured once it has moved, so that a click that doesn't drag still reaches its row.
  const down = (event: PointerEvent<HTMLDivElement>) => {
    const wheel = wheelRef.current;
    if (!wheel || event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { y: event.clientY, top: wheel.scrollTop, id: event.pointerId, moved: false };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const wheel = wheelRef.current;
    const held = drag.current;
    if (!wheel || !held) return;
    const by = event.clientY - held.y;
    if (!held.moved) {
      if (Math.abs(by) <= 3) return;
      held.moved = true;
      wheel.style.scrollSnapType = "none";
      wheel.setPointerCapture?.(held.id);
    }
    wheel.scrollTop = held.top - by;
  };
  const up = () => {
    const wheel = wheelRef.current;
    const held = drag.current;
    if (!wheel || !held) return;
    drag.current = null;
    if (!held.moved) return;
    wheel.style.scrollSnapType = "";
    scrollTo(Math.round(wheel.scrollTop / PITCH) * PITCH, true);
    later();
  };

  return (
    <div
      ref={wheelRef}
      className="lg-wheel"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={items[0]?.value}
      aria-valuemax={items[count - 1]?.value}
      aria-valuenow={items[index]?.value}
      aria-valuetext={items[index]?.label}
      data-end={end ? "" : undefined}
      onKeyDown={key}
      onScroll={() => {
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(paint);
        later();
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onTouchStart={() => (touching.current = true)}
      onTouchEnd={() => {
        touching.current = false;
        later();
      }}
      onTouchCancel={() => {
        touching.current = false;
        later();
      }}
    >
      {Array.from({ length: copies }, (_, copy) =>
        items.map((item, i) => (
          <div
            key={copy * count + i}
            className="lg-wheel-row"
            aria-hidden
            onClick={() => scrollTo((copy * count + i) * PITCH, true)}
          >
            {item.label}
          </div>
        )),
      )}
    </div>
  );
}
