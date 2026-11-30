import {
  forwardRef,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type RefAttributes,
} from "react";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useStyles } from "./internal/styles";
import pageControlCss from "./styles/page-control.css?inline";

export interface PageControlProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** How many pages there are. */
  count: number;
  /** The current page, from 0. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Draw the dots on iOS's frosted capsule, as the "prominent" page control does. Without it the dots are
   * white, for a page control laid over a photo. Default true. */
  glass?: boolean;
}

/** iOS 27 shows at most eight dots; with pages hidden past an end, the two dots on that side shrink. */
const VISIBLE = 8;

/** The first page in view: the window moves only as far as it must to keep the current page on a
 * full-size dot, so it stays put while you page back and forth inside it, as iOS's does. */
export function pageWindow(pages: number, current: number, previous: number): number {
  const last = pages - VISIBLE;
  if (last <= 0) return 0;
  let first = Math.min(Math.max(previous, 0), last);
  if (current < first + (first > 0 ? 2 : 0)) first = Math.max(0, current - 2);
  else if (current > first + (first < last ? VISIBLE - 3 : VISIBLE - 1)) first = Math.min(last, current - (VISIBLE - 3));
  return first;
}

/** How big the dot is at this place in the window: 1, the two shrunk sizes measured on iOS 27, or 0 out of view. */
function dotScale(slot: number, before: boolean, after: boolean): number {
  if (slot < 0 || slot >= VISIBLE) return 0;
  if ((before && slot === 0) || (after && slot === VISIBLE - 1)) return 0.446;
  if ((before && slot === 1) || (after && slot === VISIBLE - 2)) return 0.759;
  return 1;
}

/** The iOS page control: a row of dots with the current page white, on iOS's frosted capsule. */
export const PageControl: ForwardRefExoticComponent<PageControlProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  PageControlProps
>(function PageControl({ count, value: valueProp, defaultValue = 0, onValueChange, glass = true, className, ...props }, ref) {
  useStyles(["page-control", pageControlCss]);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const pages = Math.max(0, Math.floor(count));
  const current = Math.min(Math.max(value, 0), Math.max(pages - 1, 0));
  const shown = useRef(0);
  const row = useRef<HTMLDivElement>(null);
  // The page a key asked to focus, held until its dot is drawn: a controlled owner may take a while.
  const pending = useRef<number | null>(null);
  const focusPending = () => {
    const page = pending.current;
    const dot = page === null ? null : row.current?.querySelector<HTMLElement>(`[data-page="${page}"]:not([aria-hidden])`);
    if (!dot) return;
    pending.current = null;
    // Only if focus is still on the dots, or was lost when the old dot went away.
    const active = document.activeElement;
    if (!active || active === document.body || row.current!.contains(active)) dot.focus();
  };
  useLayoutEffect(focusPending);
  const first = (shown.current = pageWindow(pages, current, shown.current));
  const before = first > 0;
  const after = first + VISIBLE < pages;
  const go = (page: number) => {
    if (page >= 0 && page < pages && page !== current) setValue(page);
  };
  // The dots in view, and two either side so one coming into view grows rather than pops in.
  const dots = [];
  for (let page = Math.max(0, first - 2); page < Math.min(pages, first + VISIBLE + 2); page++) {
    const scale = dotScale(page - first, before, after);
    dots.push(
      <button
        key={page}
        type="button"
        className="lg-page-dot"
        aria-label={`Page ${page + 1} of ${pages}`}
        aria-current={page === current ? "page" : undefined}
        aria-hidden={scale === 0 || undefined}
        data-page={page}
        tabIndex={page === current ? 0 : -1}
        style={{ "--lg-dot-x": page - first, "--lg-dot-scale": scale } as CSSProperties}
        onClick={() => {
          pending.current = null;
          go(page);
        }}
      />,
    );
  }
  const keys = (event: React.KeyboardEvent<HTMLElement>) => {
    const next = { ArrowLeft: current - 1, ArrowUp: current - 1, ArrowRight: current + 1, ArrowDown: current + 1, Home: 0, End: pages - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const page = Math.min(Math.max(next, 0), pages - 1);
    // A page far off, as End can reach, has a dot only once the moved window is drawn.
    pending.current = page;
    focusPending();
    go(page);
  };
  return (
    <div ref={ref} role="group" className={cx("lg-page-control", className)} data-platter={glass || undefined} {...props}>
      <div ref={row} className="lg-page-dots" style={{ "--lg-dots": Math.min(pages, VISIBLE) } as CSSProperties} onKeyDown={keys}>
        {dots}
      </div>
    </div>
  );
});
