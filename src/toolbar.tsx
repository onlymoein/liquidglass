import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type KeyboardEvent,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";
import { useRefraction } from "./internal/refraction";
import { scroller } from "./internal/scroller";
import { useStyles } from "./internal/styles";
import toolbarCss from "./styles/toolbar.css?inline";

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * What the bar does when content scrolls under it. `uniform` frosts a band
   * across the whole bar, as on iOS 27; `soft` only blurs it, as on iOS 26.
   */
  edge?: "uniform" | "soft" | "none";
  /**
   * Where the bar sits. `top` sticks to the top of what scrolls. `bottom` floats over its
   * bottom edge, as Mail's and Notes' toolbars do: put it last inside what scrolls. iOS 27
   * frosts nothing under a bottom toolbar, so `edge` only applies at the top.
   */
  placement?: "top" | "bottom";
}

export type ToolbarGroupProps = HTMLAttributes<HTMLDivElement>;

const items = "button:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])";
const moves: Record<string, (index: number, count: number) => number> = {
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  ArrowRight: (index, count) => (index + 1) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/** A bar of actions that stays at the top, or the bottom, of what scrolls beneath it. Put its buttons in `ToolbarGroup`s. */
export const Toolbar: ForwardRefExoticComponent<ToolbarProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  ToolbarProps
>(function Toolbar({ edge = "uniform", placement = "top", className, onKeyDown, ...props }, forwardedRef) {
  useStyles(["toolbar", toolbarCss]);
  const ref = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => ref.current!);
  const bottom = placement === "bottom";
  const band = bottom || edge === "none" ? undefined : edge;

  useEffect(() => {
    const bar = ref.current;
    if (!bar || !band) return;
    const box = scroller(bar);
    const target = box ?? window;
    const update = () => bar.toggleAttribute("data-scrolled", (box ? box.scrollTop : window.scrollY) > 0);
    update();
    target.addEventListener("scroll", update, { passive: true });
    return () => {
      target.removeEventListener("scroll", update);
      bar.removeAttribute("data-scrolled");
    };
  }, [band]);

  // Arrow keys move between the bar's items; Tab leaves the bar as usual.
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const step = moves[event.key];
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || !step || target.matches("input, textarea, select, [contenteditable]")) return;
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>(items)];
    const index = all.indexOf(target);
    if (index < 0) return;
    event.preventDefault();
    all[step(index, all.length)]?.focus();
  };

  return (
    <div
      ref={ref}
      role="toolbar"
      className={cx("lg-toolbar", className)}
      data-edge={band}
      data-placement={bottom ? "bottom" : undefined}
      onKeyDown={move}
      {...props}
    />
  );
});

/** Actions that share one piece of glass in a `Toolbar`. */
export const ToolbarGroup: ForwardRefExoticComponent<ToolbarGroupProps & RefAttributes<HTMLDivElement>> =
  /* @__PURE__ */ forwardRef<HTMLDivElement, ToolbarGroupProps>(function ToolbarGroup({ className, ...props }, forwardedRef) {
  useStyles(["toolbar", toolbarCss]);
    const ref = useRef<HTMLDivElement>(null);
    useImperativeHandle(forwardedRef, () => ref.current!);
    useRefraction(ref);
    return <div ref={ref} role="group" className={cx("lg-glass lg-toolbar-group", className)} {...props} />;
  });
