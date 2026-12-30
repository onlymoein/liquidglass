---
name: liquidglass
description: Build React UIs with @onlymoein/liquidglass, an iOS 27-style glass component library for the web (and @onlymoein/liquidglass-native for React Native and Expo). Use when a project imports @onlymoein/liquidglass or liquidglass-native, when asked for iOS-style or "liquid glass" UI in React, or when glass components look wrong, don't bend, don't show up, or slow a page down.
---

# liquidglass

`@onlymoein/liquidglass` is glass for React 18+: a frosted, rim-lit surface that bends what's
behind its edge, and iOS 27's controls built from it. Components bring their own CSS the first
time they render, so there is nothing to set up. They're client components (`"use client"` is in
the bundle), safe to import from a Next.js server component file.

```bash
npm install @onlymoein/liquidglass
```

```tsx
import { Button, Glass, Switch } from "@onlymoein/liquidglass";

<Glass style={{ borderRadius: 28, padding: 20 }}>Anything on glass</Glass>
<Switch aria-label="Wi-Fi" defaultChecked />
<Button variant="filled">Continue</Button>
```

To load every component's CSS up front instead, import `@onlymoein/liquidglass/styles.css` once.

## Before writing any glass

- **Glass needs something behind it.** It blurs, lifts and saturates its backdrop and bends the
  edge. Over a flat white page it reads as a faint grey card. Put it over a photo, a gradient,
  colourful content or content that scrolls under it, as iOS does.
- **Check the ancestors.** An ancestor with `filter`, `opacity` below 1, `mask`, `clip-path`,
  `mix-blend-mode`, `backdrop-filter`, or `will-change` naming one of those, becomes the glass's
  backdrop root. The glass then sees only what's inside that ancestor. Put such effects on
  siblings or below the glass, and fade glass in on the glass itself, not on a wrapper.
- **Don't nest glass in glass.** Glass is a `backdrop-filter`, so glass inside glass sees only
  the outer pane. Put text and icons on a `Glass`. For several buttons on one pane, use a
  `ToolbarGroup`, where buttons give up their own glass and share the group's (a `filled`
  button keeps its fill). For separate pieces that flow together, use a `GlassGroup`.
- **Shape comes from CSS.** Size, padding and `border-radius` are yours. The glass measures its own
  box and radius, and draws continuous (iOS-style) corners and a lens to fit. It refits whenever
  its size changes.
- **Every control is controlled or uncontrolled.** Pass `value`/`checked`/`open` with
  `onValueChange`/`onCheckedChange`/`onOpenChange`, or `defaultValue`/`defaultChecked`/`defaultOpen`.
  The handler names are `on…Change`, never `onChange`.
- **Label anything without text.** An icon-only `Button`, a `Switch`, a `Slider`, a `Menu` and a
  `Popover` need `aria-label` (`Menu` and `Popover` require it).

## Components

| Component | Use it for | Key props |
| --- | --- | --- |
| `Glass` | A plain piece of glass to put anything on | any `div` props |
| `Button` | Glass or filled button | `variant: "glass" \| "filled"`, `size: "small" \| "regular" \| "large"` (30/36.33/52.33 pt with a label, 25/30.67/46.67 with only an icon), `shape: "capsule" \| "circle"`, `icon`, `tint` (any CSS colour), `destructive`, `bold` (semibold label: a toolbar's "Done") |
| `Toolbar`, `ToolbarGroup` | A bar of actions that sticks to the top of what scrolls and frosts as content passes under, or floats at the bottom (Mail, Notes) | `edge: "uniform" \| "soft" \| "none"` (top only), `placement: "top" \| "bottom"`. Buttons in one `ToolbarGroup` share one piece of glass |
| `NavigationBar` | A screen's top bar: back button, actions, large title that slides into the bar | `title` (required), `subtitle`, `onBack`, `backLabel`, `leading`, `trailing`, `large` (default true), `level` |
| `Sidebar` | A glass panel of destinations: rows that fill when chosen, sections that fold away, slides out when `open` is false | `items` (rows and `{heading, items, collapsible}` sections), `value`/`defaultValue`/`onValueChange`, `open`, `header`, `footer`, `link` |
| `ScrollEdge` | The frosted band that fades in under a tab bar or bottom toolbar floating over scrolling content | `side: "top" \| "bottom"` (default bottom), `edge: "uniform" \| "soft"`, `size` (px, default 100). Decoration: hidden from screen readers |
| `TabBar` | Tabs with a lens that follows the finger | `items: { value, label, icon?, href?, badge? }[]`, `value`, `onValueChange`, `minimized`, `onExpand`, `link` (e.g. Next.js `Link`) |
| `TabBarAccessory` | A capsule of glass over the tab bar for a mini player or similar; `inline` beside a minimised bar | `aria-label`, `children` (your row), `placement: "above" \| "inline"` (position it yourself) |
| `TabBarSearch` | `TabBar` plus a search circle that grows into a search field while the tabs fold into one icon | `items` (with icons), `value`, `onValueChange`, `searching`, `onSearchingChange`, `query`, `onQueryChange`, `onSearch`, `minimized`, `onExpand`, `searchLabel`, `placeholder`, `tabsLabel`. Fills its parent's width |
| `Switch` | On/off | `checked`, `defaultChecked`, `onCheckedChange` |
| `Slider` | A number on a track | `value`, `onValueChange`, `min`, `max`, `step`, `ticks` (`true` for a mark at each step, or a list of values), `minimumIcon`, `maximumIcon` |
| `Stepper` | Minus/plus buttons | `value`, `onValueChange`, `min`, `max`, `step` |
| `SegmentedControl` | One of a few choices | `items: { value, label, disabled? }[]`, `value`, `onValueChange` |
| `Input`, `SearchField` | Text fields | `value`, `onValueChange`, `icon`, `variant: "glass" \| "fill"`, `placement: "inline" \| "toolbar"` (toolbar is the 48pt field of the bottom toolbar) |
| `Menu` | A pull-down that grows out of its trigger | `aria-label` (required), `items` (an item's own `items` make it a submenu), `label` (pill trigger), `icon`, `align`, `chevron`, `trigger` (props for the trigger `Button`) |
| `ContextMenu` | Hold down or right-click something to lift it and open a menu | `items`, `children` (what's held) |
| `Popover` | A card of glass with an arrow that opens out of its trigger and holds anything; not modal | `aria-label` (required), `children`, `label` (pill trigger), `icon`, `side: "auto" \| "bottom" \| "top"`, `align: "start" \| "center" \| "end"`, `arrow` (default true), `open`, `defaultOpen`, `onOpenChange`, `trigger` (props for the trigger `Button`) |
| `EditMenu` | The Cut / Copy / Paste capsule above a text selection; never takes focus or the selection | `items: { label, onSelect?, disabled? }[]`, `anchor` (a rect, or a `Range` or element), `open`, `onOpenChange`, `aria-label` |
| `DatePicker` | A date, a time or both, iOS's compact date picker: a calendar or wheels open from the capsule | `mode: "date" \| "time" \| "dateAndTime"`, `value`, `onValueChange`, `min`, `max`, `locale`, `firstDayOfWeek`, `name` |
| `ConfirmationDialog` | iOS's confirmation dialog on an iPhone: a popover with a title, a message and a stack of pill actions; `cancel` actions aren't drawn and run on Escape or a press outside | `actions` (`{ label, role?: "cancel" \| "destructive", onSelect? }[]`, required), `title`, `message`, `aria-label` (falls back to the title, then `label`), plus the `Popover` props (`label`, `icon`, `side`, `align`, `arrow`, `open`, `defaultOpen`, `onOpenChange`, `trigger`) |
| `Sheet` | Bottom sheet with detents | `open`, `onOpenChange`, `detents: ("medium" \| "large")[]`, `aria-label` |
| `Alert` | A modal question | `title`, `message`, `actions: { label, role?: "cancel" \| "destructive", preferred?, disabled?, onSelect?(values) }[]`, `fields?: { placeholder?, defaultValue?, type? }[]` |
| `ActionSheet` | A list of choices in the alert's glass card, one pill each, Cancel last | `open`, `onOpenChange`, `title`, `message`, `actions: { label, role?: "cancel" \| "destructive", onSelect? }[]` (the `cancel` action is also Escape and a tap outside) |
| `PageControl` | Page dots | `count`, `value`, `onValueChange`, `glass` |
| `Picker`, `PickerGroup` | The iOS wheel: rows on a drum you flick or drag, the chosen one in a capsule; `PickerGroup` sets several side by side under one capsule | `aria-label` (on the wheel), `items: { value, label }[]`, `value`, `defaultValue`, `onValueChange`, `rows` (odd, 3 to 9, default 5) |
| `ColorWell` | A round swatch that opens the colour picker (grid, spectrum, sliders, opacity) | `value` (hex: `#rrggbb` or `#rrggbbaa`), `defaultValue`, `onValueChange`, `supportsAlpha`, `title`, `swatches` |
| `Progress`, `Spinner` | Progress bar (`value` 0–1), activity indicator | `size: "small" \| "regular" \| "large"` (Spinner; 14, 20 or 37 points) |
| `GlassGroup` | Glass that flows together when pieces come close | `spacing` (points) |

Menu items are `{ label, icon?, onSelect?, href?, checked?, keepOpen?, destructive?, disabled? }`,
`{ heading }`, or `"separator"`. `href` makes an item a link: `onSelect` runs instead if given,
for a router's navigate, and ⌘, Ctrl, Shift or the middle button opens a new tab. Use
`checked` with `keepOpen: true` for settings like a theme picker. `items` makes an item a
submenu: choosing it opens a second glass card over the menu, titled with the item, and
choosing the title (or Escape, or ←) folds it back. `Menu` opens submenus; `ContextMenu` doesn't yet.
With a `checked` item, every row leaves a gutter for the checkmark. A menu that opens upward
lists its items from the bottom, like iOS (sections and rows reversed, headings stay on top of
their rows); write `items` in reading order and leave the reversing to the Menu.

```tsx
<Toolbar aria-label="Notes">
  <ToolbarGroup aria-label="Navigation">
    <Button aria-label="Back" icon={<ChevronLeft />} />
  </ToolbarGroup>
  <ToolbarGroup aria-label="Actions">
    <Button>Share</Button>
    <Button>Edit</Button>
  </ToolbarGroup>
</Toolbar>

<Menu
  aria-label="Sort"
  label="Sort"
  items={[
    { heading: "Order" },
    { label: "Newest", checked: sort === "new", keepOpen: true, onSelect: () => setSort("new") },
    { label: "Oldest", checked: sort === "old", keepOpen: true, onSelect: () => setSort("old") },
    "separator",
    { label: "Delete all", destructive: true, onSelect: clear },
  ]}
/>

<Sheet aria-label="Details" open={open} onOpenChange={setOpen} detents={["medium", "large"]}>
  {details}
</Sheet>
```

Placement rules that matter:

- `Toolbar` and `NavigationBar` go **first inside the element that scrolls**; they stick to its
  top. A `Toolbar` with `placement="bottom"` goes **last** and sticks to its bottom. Don't wrap
  them in `position: fixed`.
- `ScrollEdge` goes **last inside the element that scrolls** (first, with `side="top"`); the bar
  it sits behind floats over that element, outside it.
- `Menu`, `Popover`, `ConfirmationDialog`, `Sheet`, `Alert`, `ActionSheet`, `ContextMenu`, `EditMenu` and
  `DatePicker`'s calendar and wheels open in the top layer, so clipping and `z-index` around them don't matter.
- `EditMenu` is placed from `anchor`, which can be the selection's `Range`: it follows it as the
  page scrolls. Items that don't fit the window's width go on pages with a chevron at each end.
- In a `Sheet`, drags that start on a slider, a text field, or anything marked
  `data-lg-no-sheet-drag` stay with that element.
- A popup from another library (Radix, Base UI) gets the menu's grow-in spring with the class
  `lg-grow`. It runs on `data-open` and `data-closed`, from the popup's `transform-origin`.

## Look and theme

- Light and dark follow the system. Pin one with `data-theme="light"` or `data-theme="dark"` on any
  ancestor.
- `--lg-transparency`, set anywhere above the glass: `0` fully tinted, `0.5` regular (default),
  `1` clear. Reduce Transparency makes glass opaque and filled buttons the plain system colour; Increase Contrast makes glass heavier (still part see-through) and filled buttons, switches, sliders, progress bars and the tab bar's accent higher in contrast. With both on, glass is nearly opaque but keeps a little of what's behind it, between the two. A button's own `tint`, and any `--lg-fill`, `--lg-on` or `--lg-tab-accent` you set, are left as set.
- Colours to override in your CSS: `--lg-fill` (accent of filled buttons and sliders), `--lg-on`
  (switch on), `--lg-segmented-lens-color` (labels in a held segmented lens), `--lg-glass-tinted` (the tint below 0.5), `--lg-shine` (rim strength, 1 = iOS),
  and `--lg-contrast`/`--lg-brightness`/`--lg-saturate` (with `-small` variants for glass 60 pt or
  less). The last group is what the glass does to its backdrop.
- Lens shape on a single piece of glass: `--lg-bezel` (px of edge that bends), `--lg-thickness`
  (how far it bends), `--lg-zoom` (above 1 magnifies), `--lg-refraction` (0 turns the bend off).
  These are read **when the glass is measured**. Set them before it renders, or in a class
  present at mount. Changing them later takes effect only after the glass next changes size.

## Browsers

- **Chromium:** glass bends the live backdrop, as on iOS.
- **Safari:** same colour, blur and rim, but the edge doesn't bend. No page can bend a live
  backdrop in Safari, and that's not fixable from your side. Don't add workarounds.
- **Firefox:** same as Safari, unless you mark what's behind the glass with
  `data-liquidglass-backdrop` (a wallpaper, a hero image). Glass over it then bends a copy of it.
  Mark a small subtree, not the whole page: every element in it is copied for each glass over it.

```tsx
<img data-liquidglass-backdrop src="/wallpaper.jpg" alt="" />
```

## Performance and CSP

- Lens maps and rims are drawn in a Web Worker and reach the page as `blob:` image URLs. Glass
  is frosted at once and gains its lens a moment later. With a Content Security Policy, allow
  `worker-src blob:` and `img-src blob: data:`. Without the worker the glass draws on the page
  instead, and needs `data:`.
- Each glass holds its lens while it uses it; sizes it has left are freed. Resizing is cheap
  and doesn't leak.
- Every glass is a `backdrop-filter` layer. Dozens of large pieces over moving content cost GPU
  time on phones. Prefer a few bars and controls over a wall of glass cards.
- The repo's checks are `npm run size`, `npm run perf:lighthouse` and `npm run perf:frames`.

## When something looks wrong

| Symptom | Likely cause |
| --- | --- |
| Glass is invisible or plain grey | Nothing colourful behind it, an ancestor with `filter`/`opacity`/`mask`/`backdrop-filter` is the backdrop root, or it's nested in other glass |
| Edge doesn't bend | Safari or Firefox (expected); in Chromium, a CSP blocking `blob:` images, or `--lg-refraction: 0` |
| Lens doesn't match a new `--lg-*` value | Those are read at measure time; resize or remount the glass |
| Toolbar doesn't stick or frost | It isn't the first child of the scrolling element (a bottom one must be the last, and never frosts) |
| ScrollEdge never shows | It isn't inside the scrolling element, or nothing is left to scroll beneath it |
| A drag inside a `Sheet` moves the sheet | Mark the element `data-lg-no-sheet-drag` |
| Styles missing in a test or SSR snapshot | Styles are inserted on first client render; import `@onlymoein/liquidglass/styles.css` |

## React Native and Expo

`@onlymoein/liquidglass-native` has the same component names (`Glass`, `GlassGroup`, `Button`,
`Menu`, `Switch`, `Slider`, `Stepper`, `SegmentedControl`, `TabBar`), plus `Backdrop`, `Text` and
`ScrollView`. It needs Expo SDK 54+ and `expo-glass-effect`. On iOS it renders Apple's own UIKit
glass and controls. On Android it draws its own glass, which shows what's inside a `Backdrop`.
Read its README in `node_modules/@onlymoein/liquidglass-native/README.md` before using it. Its
props differ from the web package's in places (e.g. `Glass` takes `variant`, `tint` and
`interactive`).
