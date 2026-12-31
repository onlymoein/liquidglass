/**
 * The stylesheet's parts, in the order they're written in. Each component brings the parts it
 * needs, and they go into the page in this order whichever comes first, so the cascade is the
 * stylesheet's. `dist/styles.css` is all of them, joined in this order.
 */
export const ORDER: readonly string[] = [
  "base",
  "button",
  "tab-bar",
  "tab-bar-accessory",
  "input",
  "tab-bar-search",
  "thumb",
  "switch",
  "slider",
  "menu",
  "popover",
  "confirmation-dialog",
  "toolbar",
  "navigation-bar",
  "sidebar",
  "scroll-edge",
  "glass-group",
  "segmented-control",
  "stepper",
  "page-control",
  "picker",
  "color-well",
  "progress",
  "layer",
  "alert",
  "action-sheet",
  "context-menu",
  "edit-menu",
  "date-picker",
  "sheet",
  "popup",
  "access",
];
