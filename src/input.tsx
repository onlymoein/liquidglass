import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type ForwardRefExoticComponent,
  type InputHTMLAttributes,
  type ReactNode,
  type RefAttributes,
} from "react";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useRefraction } from "./internal/refraction";
import { useStyles } from "./internal/styles";
import inputCss from "./styles/input.css?inline";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shown before the text, such as a person or envelope glyph. */
  icon?: ReactNode;
  /** `glass` floats over content, and is what iOS 27 draws everywhere, under a large title too; `fill` is
   * the plain grey field iOS 18 and earlier put under a large title. */
  variant?: "glass" | "fill";
  /** `inline` is the 44-point field iOS draws under a title or in a search bar; `toolbar` is the 48-point
   * one it floats in the bottom toolbar, which fills the width it's given. */
  placement?: "inline" | "toolbar";
}

export const Input: ForwardRefExoticComponent<InputProps & RefAttributes<HTMLInputElement>> = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  InputProps
>(function Input({ value: valueProp, defaultValue = "", onValueChange, icon, variant = "glass", placement = "inline", className, style, ...props }, forwardedRef) {
  useStyles(["input", inputCss]);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  useImperativeHandle(forwardedRef, () => inputRef.current!);
  useRefraction(rootRef);

  return (
    <div
      ref={rootRef}
      className={cx("lg-glass lg-input", className)}
      data-variant={variant === "glass" ? undefined : variant}
      data-placement={placement === "inline" ? undefined : placement}
      style={style}
      onPointerDown={(event) => {
        if (event.target !== inputRef.current) inputRef.current?.focus();
      }}
    >
      {icon == null ? null : <span className="lg-input-icon">{icon}</span>}
      <input ref={inputRef} value={value} onChange={(event) => setValue(event.currentTarget.value)} {...props} />
      {props.type === "search" && value && !props.disabled ? (
        <button
          type="button"
          className="lg-input-clear"
          aria-label="Clear"
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => {
            setValue("");
            inputRef.current?.focus();
          }}
        >
          {/* iOS 27's filled circle with the cross cut out, so the glass shows through it. */}
          <svg viewBox="0 0 20 20" fill="currentColor" fillRule="evenodd" aria-hidden>
            <path d="M1.4 10a8.6 8.6 0 1 0 17.2 0a8.6 8.6 0 1 0-17.2 0ZM13.27 11.89A.97.97 0 0 1 11.89 13.27L10 11.38 8.11 13.27A.97.97 0 0 1 6.73 11.89L8.62 10 6.73 8.11A.97.97 0 0 1 8.11 6.73L10 8.62 11.89 6.73A.97.97 0 0 1 13.27 8.11L11.38 10Z" />
          </svg>
        </button>
      ) : null}
    </div>
  );
});
