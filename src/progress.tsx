import {
  forwardRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";
import { useStyles } from "./internal/styles";
import menuCss from "./styles/menu.css?inline";
import progressCss from "./styles/progress.css?inline";

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** How far along, from 0 to 1. */
  value: number;
}

/** A thin bar that fills as work goes on. */
export const Progress: ForwardRefExoticComponent<ProgressProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  ProgressProps
>(function Progress({ value, className, style, ...props }, ref) {
  useStyles(["menu", menuCss], ["progress", progressCss]);
  const amount = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  return (
    <div
      ref={ref}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={amount}
      className={cx("lg-progress", className)}
      style={{ ...style, "--lg-progress": amount } as CSSProperties}
      {...props}
    >
      <span className="lg-progress-fill" />
    </div>
  );
});

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** iOS's sizes: 14, 20 (the default) or 37 points across. */
  size?: "small" | "regular" | "large";
}

const BLADES = [0, 1, 2, 3, 4, 5, 6, 7];

/** The iOS activity indicator: eight blades that fade round in turn. */
export const Spinner: ForwardRefExoticComponent<SpinnerProps & RefAttributes<HTMLSpanElement>> = /* @__PURE__ */ forwardRef<
  HTMLSpanElement,
  SpinnerProps
>(function Spinner({ size = "regular", className, ...props }, ref) {
  useStyles(["menu", menuCss], ["progress", progressCss]);
  return (
    <span ref={ref} role="status" aria-label="Loading" data-size={size} className={cx("lg-spinner", className)} {...props}>
      {BLADES.map((blade) => (
        <i key={blade} style={{ "--lg-blade": blade } as CSSProperties} />
      ))}
    </span>
  );
});
