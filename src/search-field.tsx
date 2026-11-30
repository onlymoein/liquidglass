import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from "react";

import { Input, type InputProps } from "./input";
import { useStyles } from "./internal/styles";

export type SearchFieldProps = Omit<InputProps, "type">;

/** iOS 27's magnifier, fitted to the SF Symbol iOS 27.2 draws in a search field. */
const magnifier = (
  <svg viewBox="0 0 20.667 19.333" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden>
    <circle cx="8.8" cy="8.2" r="5.9" strokeWidth={1.75} />
    <path d="m13.07 12.27 4.43 4.23" strokeWidth={2.5} />
  </svg>
);

/** An `Input` for searching: a magnifier icon, a "Search" placeholder and a clear button. */
export const SearchField: ForwardRefExoticComponent<SearchFieldProps & RefAttributes<HTMLInputElement>> = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  SearchFieldProps
>(function SearchField({ icon = magnifier, placeholder = "Search", ...props }, ref) {
  useStyles();
  return <Input ref={ref} type="search" icon={icon} placeholder={placeholder} {...props} />;
});
