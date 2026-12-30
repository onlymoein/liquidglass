<div align="center">

# liquidglass

### Apple's iOS 27 Liquid Glass for React and React Native

Glass that bends the light behind it, and the iOS controls built from it,<br>
measured against the real thing on the iOS simulator.

[![react on npm](https://img.shields.io/npm/v/@onlymoein/liquidglass?logo=react&label=react&color=0a84ff)](https://www.npmjs.com/package/@onlymoein/liquidglass)
[![react native on npm](https://img.shields.io/npm/v/@onlymoein/liquidglass-native?logo=expo&label=react%20native&color=0a84ff)](https://www.npmjs.com/package/@onlymoein/liquidglass-native)
[![one Button, minified and compressed](https://img.shields.io/badge/one%20Button-12%20kB-34c759)](#performance)
[![TypeScript](https://img.shields.io/npm/types/@onlymoein/liquidglass?logo=typescript&logoColor=white)](https://www.npmjs.com/package/@onlymoein/liquidglass)
[![MIT license](https://img.shields.io/npm/l/@onlymoein/liquidglass)](LICENSE)

**[Live demo](https://onlymoein.github.io/liquidglass/)** · **[Web quick start](#react-for-the-web)** · **[React Native quick start](#react-native-and-expo)** · **[Prompt for your AI agent](#use-it-with-an-ai-agent)** · **[Performance](#performance)** · **[FAQ](#faq)**

<table>
  <tr>
    <td align="center"><a href="https://github.com/onlymoein/liquidglass/blob/main/assets/liquidglass-v0.10-parity.mp4"><img src="https://raw.githubusercontent.com/onlymoein/liquidglass/main/assets/liquidglass-v0.10-parity.gif" width="360" alt="Side-by-side recording of real iOS 27 controls and liquidglass: buttons, switch, slider, menu, alert, sheet and tab bar."></a></td>
    <td align="center"><a href="https://github.com/onlymoein/liquidglass/blob/main/native/assets/demo-ios.mp4"><img src="https://raw.githubusercontent.com/onlymoein/liquidglass/main/native/assets/demo-ios.gif" width="200" alt="The React Native example app on iOS 27: switch, slider, stepper, segmented control, menu, the tab bar's lens, and the tab bar shrinking as the page scrolls."></a></td>
    <td align="center"><a href="https://github.com/onlymoein/liquidglass/blob/main/native/assets/demo-android.mp4"><img src="https://raw.githubusercontent.com/onlymoein/liquidglass/main/native/assets/demo-android.gif" width="200" alt="The same gestures in the example app on Android, with this package's glass."></a></td>
  </tr>
  <tr>
    <td align="center"><b>Web</b><br><sub>real iOS 27 left, liquidglass right</sub></td>
    <td align="center"><b>React Native, iOS</b><br><sub>Apple's own glass</sub></td>
    <td align="center"><b>React Native, Android</b><br><sub>drawn to iOS's measurements</sub></td>
  </tr>
</table>

</div>

## Use it with an AI agent

Copy this prompt into Claude Code, Cursor, Codex or any coding agent, and replace the last step with what you want built. It has the agent pick the right package for your project and read the liquidglass skill before it writes any code.

```text
Add Apple's iOS 27 Liquid Glass to this app using liquidglass.

1. Before writing any code, install the liquidglass agent skill and read it:
     npx skills add onlymoein/liquidglass
   If you can't run that, read the skill straight from GitHub:
     https://github.com/onlymoein/liquidglass/blob/main/skills/liquidglass/SKILL.md
   Follow it for everything below.

2. Look at this project and pick the matching package:
   - A website or web app (React, Next.js, Vite, Remix):
       npm install @onlymoein/liquidglass
   - A mobile app (React Native or Expo):
       npx expo install @onlymoein/liquidglass-native expo-glass-effect
     It has native code, so rebuild with `npx expo run:ios` or `npx expo run:android`;
     it doesn't run in Expo Go. Read node_modules/@onlymoein/liquidglass-native/README.md,
     and on Android wrap what the glass should show in a <Backdrop>.
   If the project has both, use each package in its own app.

3. Use the library's components (Glass, Button, Switch, Slider, Stepper, SegmentedControl,
   Menu, TabBar, and on the web Toolbar, NavigationBar, Sheet, Alert, DatePicker, Input) instead of
   hand-made blur or "glassmorphism" CSS. Keep to the skill's rules: put glass over
   something colourful, don't nest glass inside glass, don't wrap it in opacity or filter,
   and give icon-only controls an aria-label (accessibilityLabel in React Native).

4. Build this: <describe what you want, for example "replace the bottom navigation with
   a TabBar and the settings toggles with Switch">

5. When you're done, run the app, look at the screens you changed, and tell me what you
   changed and anything that didn't work.
```

The skill teaches the agent both packages: the components and their props, theming, browser differences, and what to check when glass looks wrong. To install it yourself:

```bash
npx skills add onlymoein/liquidglass
```

It also ships in the web package, at `node_modules/@onlymoein/liquidglass/skills/liquidglass/SKILL.md`.

## Performance

Glass is expensive to draw, so liquidglass does the heavy work where it can't slow your page down. These numbers are from the demo and the bundle, checked on every pull request:

| Measured | Result |
| --- | --- |
| **Lighthouse (mobile)** | 99 performance score |
| **Page held up while scrolling** | 0 ms, with no dropped frames |
| **One `Button`** | about 12 kB, minified and compressed |
| **Every component** | about 31 kB; bundlers drop what you don't use |
| **Dragging the window narrower** | memory stays flat; unused lenses are freed |

- The lens maps and rims are drawn in a Web Worker, off the page's thread. Glass is frosted at once and picks up its lens a moment later.
- Each piece of glass holds only the maps it's drawn with, and they're freed once nothing uses them.
- Each component brings only its own CSS, the first time it renders.
- Safari uses its native blur, and Firefox's bent copy of a backdrop updates in small slices while the page is idle, so neither holds the page up.
- **Content Security Policy:** allow `worker-src blob:` and `img-src blob: data:`.

The checks are `npm run size`, `npm run perf:lighthouse` and `npm run perf:frames`. The last one scrolls the demo, grows and restyles Firefox's copied backdrop, and drags the window narrower, failing if the page is held up or lenses pile up.

## Why liquidglass

- **One API for web and mobile.** `Button`, `Switch`, `Slider`, `Menu`, `TabBar` and the rest have the same names and props in React and React Native.
- **Measured, not eyeballed.** The repo runs real iOS controls and this library side by side on the simulator and measures the difference. In Chrome, glass colour is within 2 levels out of 255 of iOS.
- **The real thing on iPhone.** In React Native on iOS, the components are Apple's own UIKit glass and controls. On Android, the package draws the glass itself, to the same measurements.
- **Moves like iOS.** Presses, menus, sheets and the tab bar's lens are on springs fitted to recordings of iOS 27.
- **Fast.** 99 on Lighthouse mobile, nothing holding up the page, about 12 kB per `Button`. See [Performance](#performance).
- **Accessible.** Keyboard and screen-reader support throughout. Reduce Transparency and Increase Contrast change glass, filled buttons, switches, sliders, progress bars and the tab bar the way they do on iOS 27, and with both on, glass stays a little see-through, as there.
- **Ready for AI coding agents.** A [ready-made prompt](#use-it-with-an-ai-agent) and an agent skill teach Claude Code, Cursor or Codex the whole library.

## Quick start

| You're building | Package | Runs on |
| --- | --- | --- |
| A website or web app (React, Next.js, Vite, Remix) | [`@onlymoein/liquidglass`](https://www.npmjs.com/package/@onlymoein/liquidglass) | Chrome, Edge, Safari, Firefox |
| A mobile app (React Native, Expo) | [`@onlymoein/liquidglass-native`](https://www.npmjs.com/package/@onlymoein/liquidglass-native) | iOS and Android |

### React for the web

```bash
npm install @onlymoein/liquidglass
```

```tsx
import { Button, Glass, Switch } from "@onlymoein/liquidglass";

export function Settings() {
  return (
    <Glass style={{ borderRadius: 28, padding: 20 }}>
      <Switch aria-label="Wi-Fi" defaultChecked />
      <Button variant="filled">Continue</Button>
    </Glass>
  );
}
```

There's no other setup: each component brings its own CSS the first time it renders. It needs React 18 or later. Put glass over a photo, a gradient or content that scrolls, since glass shows what's behind it.

### React Native and Expo

```bash
npx expo install @onlymoein/liquidglass-native expo-glass-effect
npx expo run:ios   # or run:android
```

```tsx
import { Button, Glass, Slider, Switch } from "@onlymoein/liquidglass-native";

export function Player() {
  return (
    <Glass style={{ padding: 16, borderRadius: 28, gap: 12 }}>
      <Switch defaultChecked />
      <Slider defaultValue={0.5} />
      <Button label="Done" variant="filled" onPress={() => {}} />
    </Glass>
  );
}
```

It needs Expo SDK 54 or later and a development build; it doesn't run in Expo Go. On Android, wrap what the glass should show in a `Backdrop`. The full guide is in the **[React Native README](native/)**.

## Components

| Component | What it is | Web | React Native |
| --- | --- | :---: | :---: |
| `Glass` | A plain piece of glass to put anything on | ✓ | ✓ |
| `GlassGroup` | Glass that flows together when pieces come close | ✓ | ✓ |
| `Button` | A glass or filled button in iOS 27's measured sizes, capsule or circle, with an optional icon or tint | ✓ | ✓ |
| `Switch` | An on/off switch with a glass thumb | ✓ | ✓ |
| `Slider` | A slider with a glass thumb | ✓ | ✓ |
| `Stepper` | Two buttons that step a number down and up | ✓ | ✓ |
| `SegmentedControl` | A row of choices with a thumb that lifts into a lens under a finger | ✓ | ✓ |
| `Menu` | A menu that grows out of its button | ✓ | ✓ |
| `TabBar` | Tabs with a lens that follows the finger | ✓ | ✓ |
| `TabBarAccessory` | The capsule over the tab bar that holds a mini player or similar, and goes inline beside a minimised bar | ✓ | |
| `TabBarSearch` | A tab bar with a search circle beside it, which grows into the search field while the tabs fold into one icon | ✓ | |
| `Toolbar`, `ToolbarGroup` | A bar of actions at the top that frosts as content scrolls under it, or floating at the bottom | ✓ | |
| `NavigationBar` | A screen's top bar: back button, actions, a large title that slides into the bar | ✓ | |
| `Sidebar` | A panel of glass for an app's destinations, with rows that fill when chosen and sections that fold away | ✓ | |
| `ScrollEdge` | The frosted band that fades in under a bar floating over scrolling content | ✓ | |
| `Input`, `SearchField` | Text fields set in glass, in iOS's 44pt size or the 48pt one of the bottom toolbar | ✓ | |
| `ContextMenu` | A menu that opens when you hold something down or right-click it | ✓ | |
| `Popover` | A card of glass with an arrow that opens out of its trigger and holds whatever you put in it | ✓ | |
| `EditMenu` | The Cut / Copy / Paste capsule above a text selection, paged when it doesn't fit | ✓ | |
| `DatePicker` | A date, a time or both on capsules that open a calendar or time wheels on glass | ✓ | |
| `ConfirmationDialog` | iOS's confirmation dialog on an iPhone: a popover with a title, a message and a stack of pill actions | ✓ | |
| `Sheet` | A sheet that rises from the bottom and drags between heights | ✓ | |
| `Alert` | A modal question with pill buttons, text fields and a preferred action | ✓ | |
| `ActionSheet` | A list of choices in the alert's glass card, one pill each, with Cancel last | ✓ | |
| `PageControl` | Page dots on iOS's frosted capsule, eight at most in view | ✓ | |
| `Picker`, `PickerGroup` | The iOS wheel: rows on a drum that you flick or drag to one, with the chosen row in a capsule | ✓ | |
| `ColorWell` | A round swatch in a ring of colours that opens a picker: grid, spectrum, sliders, opacity and an eyedropper | ✓ | |
| `Progress`, `Spinner` | A progress bar and the activity indicator, in iOS's three sizes | ✓ | |
| `Backdrop`, `Text`, `ScrollView` | What glass shows on Android, an iOS-like typeface, and iOS's bounce | | ✓ |

Every control can be **controlled** (`value` / `checked` / `open` with `onValueChange` / `onCheckedChange` / `onOpenChange`) or **uncontrolled** (`defaultValue` / `defaultChecked` / `defaultOpen`).

<details>
<summary><b>Web components in detail</b>: Toolbar, NavigationBar, Sidebar, ScrollEdge, Menu, Popover, ConfirmationDialog, Slider, Sheet, Alert, ActionSheet, TabBar, TabBarAccessory, TabBarSearch, GlassGroup</summary>

#### Toolbar

```tsx
import { Button, Toolbar, ToolbarGroup } from "@onlymoein/liquidglass";

<Toolbar aria-label="Notes">
  <ToolbarGroup aria-label="Navigation">
    <Button>Back</Button>
  </ToolbarGroup>
  <ToolbarGroup aria-label="Actions">
    <Button>Share</Button>
    <Button>Edit</Button>
  </ToolbarGroup>
</Toolbar>
```

Put it first inside whatever scrolls; it sticks to the top. Buttons in one group share a piece of glass, and their labels are medium weight as on iOS; `bold` sets the confirming one (`<Button bold>Done</Button>`) in semibold. When content scrolls under the bar, a frosted band fades in, as on iOS 27. Use `edge="soft"` for iOS 26's lighter blur, or `edge="none"` for neither. The arrow keys move between actions.

`placement="bottom"` makes the bar Mail's and Notes': put it last inside whatever scrolls, and it floats over the bottom edge with 48-point glass 28 points in from the sides and bottom, as measured on iOS 27.2. A lone icon is a 48-point circle. Nothing under it is frosted, as on iOS, and taps between its pieces of glass reach the content.

#### NavigationBar

```tsx
import { Button, NavigationBar, ToolbarGroup } from "@onlymoein/liquidglass";

<NavigationBar
  title="Inbox"
  subtitle="3 unread"
  onBack={goBack}
  trailing={
    <ToolbarGroup aria-label="Actions">
      <Button aria-label="Compose" icon={<ComposeIcon />} />
    </ToolbarGroup>
  }
/>
```

A `Toolbar` with a title. The title starts large and scrolls away with the content, and a smaller one fades into the bar once it's gone. `large={false}` keeps the small title from the start. `subtitle` adds a line of detail under the title: grey under the large one, and in the bar the title shrinks to make room for it, as on iOS 27. `onBack` adds the round back button, and `leading` and `trailing` hold other actions.

#### Sidebar

```tsx
import { Sidebar } from "@onlymoein/liquidglass";

<Sidebar
  aria-label="Mailboxes"
  value={mailbox}
  onValueChange={setMailbox}
  open={sidebarOpen}
  header={<strong>Mail</strong>}
  items={[
    { value: "inbox", label: "Inbox", icon: <InboxIcon />, badge: 3 },
    { value: "drafts", label: "Drafts", icon: <DraftIcon /> },
    { heading: "Folders", collapsible: true, items: [{ value: "travel", label: "Travel", icon: <FolderIcon /> }] },
  ]}
/>
```

The panel iPad and Mac apps float beside their content. It fills the height of whatever holds it, 320 points wide unless `--lg-sidebar-width` says otherwise, so inset it from the edges yourself. The chosen row is filled with a capsule, icons take the accent colour, and a section with `collapsible` folds away from its heading. `open={false}` slides it out to the left and makes it inert; the button that brings it back is yours. A row with an `href` is a link (`link` swaps in your router's component), and `javascript:` and `data:` URLs are dropped. The arrow keys move between rows and headings.

#### ScrollEdge

```tsx
import { ScrollEdge, TabBar } from "@onlymoein/liquidglass";

<div className="screen" style={{ overflowY: "auto" }}>
  {content}
  <ScrollEdge />
</div>
<TabBar aria-label="Sections" items={items} />
```

Put it last inside whatever scrolls, and when content runs under the bottom of the screen, a frosted band fades in beneath the tab bar or bottom toolbar, as on iOS. It fades out again once the scroll reaches the end. `edge="soft"` is iOS 26's lighter blur, `size` is how tall the band is in pixels (100 by default: the bar, then a 24px fade), and `side="top"` goes first and guards the top for a bar that isn't a `Toolbar`, which frosts its own edge. Reduce Transparency swaps the blur for a plain fade. The band is at stacking level 0, so a bar that comes after it in the page paints over it; a bar that comes before it needs a `z-index` of 1 or more.

#### Menu

```tsx
import { Menu } from "@onlymoein/liquidglass";

<Menu
  aria-label="Account"
  label="Account"
  items={[
    { heading: "Appearance" },
    { label: "Light", checked: theme === "light", keepOpen: true, onSelect: () => setTheme("light") },
    { label: "Dark", checked: theme === "dark", keepOpen: true, onSelect: () => setTheme("dark") },
    "separator",
    { label: "Share", items: [{ label: "Copy link", onSelect: copyLink }, { label: "Mail", onSelect: mail }] },
    { label: "Sign out", destructive: true, onSelect: signOut },
  ]}
/>
```

- With a `label` the trigger is a pill, like iOS's pull-down button. Without one it's a round button with an ellipsis or your `icon`.
- `align` lines the menu up with the trigger's `start`, `center` or `end`. `trigger` passes props to the trigger button, such as `{ variant: "filled" }`.
- An item with `href` is a link: `onSelect` runs instead if it's given, for your router, and ⌘, Ctrl, Shift or the middle button opens a new tab.
- `checked` shows a checkmark, and `keepOpen` leaves the menu open so the change can be seen.
- `items` on an item makes it a submenu, as on iOS: choosing it opens a second card of glass over the menu, grown out of that row and titled with it, while the menu behind shrinks and dims. Choosing the title, Escape or ← folds the card back into its row, and → opens one from the keyboard. Submenus can nest. Web only for now, and `ContextMenu` doesn't open them yet.
- With a `checked` item in the menu, every row leaves a gutter for the checkmark, so the labels line up as on iOS.
- Where there's no room below, the menu opens upward and lists its items from the bottom, like iOS: sections and rows run in reverse, with each heading still above its own rows. `items` stays in the order you wrote it.
- It opens in the top layer, so nothing around the trigger can clip it.

#### Popover

```tsx
import { Popover, Slider } from "@onlymoein/liquidglass";

<Popover aria-label="Display" label="Display" icon={<SlidersIcon />}>
  <Slider aria-label="Brightness" value={brightness} onValueChange={setBrightness} />
</Popover>
```

A popover is a card of glass with an arrow, which grows out of its trigger and holds anything: text, controls, a small form. It's the iOS popover, not a menu, so what's in it is yours, and it isn't modal. Escape, a press outside, or moving focus out of it closes it. Escape returns focus to the trigger; a press outside or tabbing away leaves focus where it went. It opens in the top layer like `Menu`, so nothing can clip it.

It opens below the trigger, or above when there isn't room (`side` is `"auto"`, `"bottom"` or `"top"`, and a side that doesn't fit gives way to the other one). `align` lines it up with the trigger's centre, start or end. The arrow always points at the trigger's centre, and slides along the card as the card is held against the window's edge, but stays clear of its rounded corners. It's UIKit's arrow as measured on iOS 27.2: 33 points wide, rising 12.6 with its rounded tip touching the trigger, and the card stands 10 points from the window. `arrow={false}` leaves it off, and the card floats beside its trigger instead. A popover taller than the room scrolls its content, and follows its trigger as the page scrolls.

With a `label` the trigger is a pill; without one, a round button with your `icon`, and `aria-label` names both it and the popover. `trigger` passes anything else to the button. Opened from the keyboard, focus starts on the first control in the popover; opened with a pointer it stays on the card, so nothing comes up ringed.

The card is as wide as its content, between 200 and 340 points. Set `--lg-popover-width`, `--lg-popover-min-width`, `--lg-popover-max-width`, `--lg-popover-padding` (16px 20px) and `--lg-popover-radius` (34px, as measured) on the popover or any parent to change that.

#### ConfirmationDialog

```tsx
import { ConfirmationDialog } from "@onlymoein/liquidglass";

<ConfirmationDialog
  label="Options"
  title="Delete this shipment?"
  message="This can't be undone."
  actions={[
    { label: "Archive", onSelect: archive },
    { label: "Delete", role: "destructive", onSelect: remove },
    { label: "Cancel", role: "cancel" },
  ]}
/>
```

The dialog SwiftUI's `.confirmationDialog` shows on an iPhone: a `Popover` with its arrow on the trigger, holding a title, a message and a stack of pill actions. It takes the popover's `label`, `icon`, `side`, `align`, `arrow`, `trigger`, `open`, `defaultOpen` and `onOpenChange`. Choosing an action runs its `onSelect` and closes the dialog. As on iOS, a `cancel` action isn't drawn: Escape, a press outside or the trigger closes the dialog, and that runs the cancel action's `onSelect`. A `destructive` action is red. `aria-label` names the dialog, and falls back to the title, then the trigger's label.

It is 240.33 points wide with 207-point pills (48 tall, 24 radius, 8 apart) 16.67 in from each edge, a 17-point semibold title over a 15-point message, as measured on iOS 27.2. Beyond that it takes everything from the popover, including its `--lg-popover-*` variables, and `--lg-confirm-action` and `--lg-confirm-message` set the pill and message colours.

#### Slider

```tsx
import { Slider } from "@onlymoein/liquidglass";

<Slider
  aria-label="Volume"
  min={0}
  max={10}
  step={1}
  ticks
  minimumIcon={<SpeakerLow />}
  maximumIcon={<SpeakerHigh />}
  value={volume}
  onValueChange={setVolume}
/>
```

- `ticks` puts a mark at every `step`, as SwiftUI's stepped slider does, white over the fill and dark over the rest. It draws none if that would be more than 50, which would run together; pass a list instead, such as `ticks={[0, 25, 50, 75, 100]}`, to mark only those values.
- `minimumIcon` and `maximumIcon` sit either side of the track in secondary ink, like UISlider's minimum and maximum value images. They are decoration and hidden from screen readers, so label the slider itself with `aria-label`.

#### Sheet, Alert and ActionSheet

```tsx
import { ActionSheet, Alert, Sheet } from "@onlymoein/liquidglass";

<Sheet aria-label="Details" open={open} onOpenChange={setOpen}>
  {details}
</Sheet>

<Alert
  open={asking}
  onOpenChange={setAsking}
  title="Delete shipment?"
  message="This can't be undone."
  actions={[{ label: "Cancel", role: "cancel" }, { label: "Delete", role: "destructive", onSelect: remove }]}
/>

<ActionSheet
  open={choosing}
  onOpenChange={setChoosing}
  title="Delete shipment?"
  actions={[{ label: "Delete", role: "destructive", onSelect: remove }, { label: "Archive", onSelect: archive }, { label: "Cancel", role: "cancel" }]}
/>

<Alert
  open={renaming}
  onOpenChange={setRenaming}
  title="Rename shipment"
  fields={[{ placeholder: "Name", defaultValue: shipment.name }]}
  actions={[{ label: "Cancel", role: "cancel" }, { label: "Save", preferred: true, onSelect: ([name]) => rename(name) }]}
/>
```

An `Alert` with `fields` takes focus in the first one, and the action gets what was typed. The `preferred` action is filled and semibold, and Return chooses it.

A sheet rests at half height as floating glass, and at full height as an opaque panel. `detents` chooses which heights it has. Drag it from anywhere, not just the handle. Scrolling content inside it hands drags back and forth as on iOS. Drags that start on a slider, a text field or anything marked `data-lg-no-sheet-drag` stay with that element.

An action sheet takes the same `actions` as an alert. It is the alert's card, as iOS 27 draws it on an iPhone: centred a little below the middle, with the title and message at the leading edge and each choice a pill in a stack. The `cancel` action is the last pill, wherever the list has it, and Escape, or a tap anywhere outside the sheet, does what Cancel does. Up and down move between its choices. It doesn't point at a button the way iOS's does when it has a source view; that form, which is narrower and leaves Cancel out, isn't drawn yet.

#### TabBar

Give items an `icon` for the 62-point iOS tab bar. `minimized` shrinks it to the current tab's icon, as iOS does when a page scrolls down, and `onExpand` tells you when that icon is tapped. Items with an `href` render through `link`, such as Next.js's `Link`.

#### TabBarAccessory

```tsx
import { Button, TabBar, TabBarAccessory } from "@onlymoein/liquidglass";

<TabBarAccessory aria-label="Now playing" placement={minimized ? "inline" : "above"}>
  <Artwork />
  <span>Blue in Green</span>
  <Button aria-label="Pause" size="small" icon={<PauseIcon />} />
</TabBarAccessory>
<TabBar minimized={minimized} onExpand={() => setMinimized(false)} items={items} />
```

The tab bar's bottom accessory, as in SwiftUI's `tabViewBottomAccessory`: a capsule of glass, 48 points tall, for a mini player or any row that goes with the tabs. It draws the capsule and lays its content out in a row; the buttons in it are yours. `placement="above"` is the capsule over the bar, `"inline"` the 39-point one beside the bar once `minimized` has shrunk it, and switching between them eases its height and corners. Moving it, over the bar or into the row beside it, is up to your layout: the phone demo places it with absolute positioning against a wrapper around the bar. The 48 and 39 point heights are set by eye, not measured on an iOS 27 simulator.

#### TabBarSearch

```tsx
<TabBarSearch
  items={[{ value: "songs", label: "Songs", icon: <NoteIcon /> }, { value: "radio", label: "Radio", icon: <RadioIcon /> }]}
  value={tab}
  onValueChange={setTab}
  searching={searching}
  onSearchingChange={setSearching}
  query={query}
  onQueryChange={setQuery}
/>
```

The iOS tab bar with a search tab. Tapping the circle grows it into the search field and folds the tabs into the icon of the tab you came from, which stays selected. Tapping that icon, or pressing Escape, closes the search and empties the field. `minimized` and `onExpand` fold the tabs on scroll as for `TabBar`, and the circle stays. It fills the width it's given, so put it in a box as wide as the screen. Give the tabs icons.

Give an item a `badge` for the red mark on its icon: a number or a string shows as text, `true` shows a plain dot, and `0` or `false` show nothing. It needs an `icon`, and screen readers hear the text after the label. Badges are on the web `TabBar` only for now.

```tsx
<TabBar items={[{ value: "mail", label: "Mail", icon: <MailIcon />, badge: 12 }]} />
```

#### GlassGroup

```tsx
import { Button, GlassGroup } from "@onlymoein/liquidglass";

<GlassGroup spacing={20} style={{ gap: 6 }}>
  <Button aria-label="Add" icon={<PlusIcon />} />
  <Button aria-label="Edit" icon={<PencilIcon />} />
</GlassGroup>
```

Glass closer together than `spacing` becomes one shape, and parts again as it moves away.

#### Popups from other libraries

Add the class `lg-grow` to a popup from Radix, Base UI or similar. It then grows out of its `transform-origin` on `data-open` and shrinks away on `data-closed`, with the menu's spring.

</details>

<details>
<summary><b>Theming</b>: light and dark, transparency, colours</summary>

**Light and dark** follow the system. To pin one, set `data-theme="light"` or `data-theme="dark"` on any element.

**Transparency** works like the iOS 27 setting. `--lg-transparency` runs from `0` (fully tinted) through `0.5` (regular, the default) to `1` (clear). Set it anywhere and the glass inside follows. If someone's system is set to reduce transparency, glass is opaque (white, or `rgb(20 20 20)` in dark mode) and filled buttons are the plain system colour, as on iOS. Increase contrast keeps glass part see-through but heavier, and gives filled buttons, switches, sliders, progress bars and the tab bar's accent iOS's higher-contrast colours (darker in light mode, lighter in dark mode). Reduce transparency gives the tab bar one plain blue and a dimmer selected pill. A `tint` of your own, and any `--lg-fill`, `--lg-on` or `--lg-tab-accent` you set, are left as you set them.

```css
:root {
  --lg-transparency: 0.8;
}
```

**Colours** are CSS variables you can override:

| Variable | What it sets |
| --- | --- |
| `--lg-fill` | The accent colour of filled buttons and sliders |
| `--lg-on` | A switch that's on |
| `--lg-placeholder` | A text field's placeholder; ink of the text colour at a fixed strength, as on iOS 27 |
| `--lg-fill-preferred` | An alert's preferred action in dark mode (iOS draws it cyan); not set in light, where it takes `--lg-fill` |
| `--lg-segmented-lens-color` | The labels a held segmented control's lens carries; each keeps its own colour otherwise |
| `--lg-glass-tinted` | The tint when `--lg-transparency` is below `0.5` |
| `--lg-shine` | How strong the rim's lines are; `1` matches iOS 27 |
| `--lg-page-dot`, `--lg-page-dot-current` | A page control's dots, and the current page's (white by default, as on iOS) |
| `--lg-contrast`, `--lg-brightness`, `--lg-saturate` | What glass does to what's behind it (add `-small` for glass 60 points tall or less) |

</details>

## Browser support

| Browser | Colour, blur and rim | Edge bends like iOS |
| --- | :---: | :---: |
| Chrome, Edge and other Chromium browsers | ✓ | ✓ |
| Safari (Mac, iPhone, iPad) | ✓ | |
| Firefox | ✓ | Over content you mark |

Only Chromium lets a page bend what's behind an element. Everywhere else the glass looks the same, but its edge doesn't bend. In Firefox, add `data-liquidglass-backdrop` to a wallpaper or hero image behind the glass, and the glass bends a copy of it. Keep it to a small area, since everything inside it is copied for every piece of glass over it.

```tsx
<img data-liquidglass-backdrop src="/wallpaper.jpg" alt="" />
```

## FAQ

**Does it work in Next.js?**
Yes. The components are client components, so you can import them from server component files. Their styles are added on the client.

**Why doesn't the edge bend in Safari?**
Safari doesn't let a web page filter what's behind an element. The glass has the same colour, blur and rim there; only the bend is missing.

**My glass is invisible or plain grey.**
Glass needs something colourful behind it. Also check its ancestors: one with `opacity` below 1, `filter`, `mask` or `backdrop-filter` limits the glass to what's inside that ancestor. Glass nested in other glass has the same problem.

**Does the React Native package work in Expo Go?**
No. It has native code, so it needs a development build (`npx expo run:ios`) or EAS Build.

**What about Android?**
Android has no Liquid Glass, so the package draws its own to iOS's measurements. It bends from Android 13, and is blurred and toned without the bend before that. See [Android](native/#android).

**I used glisse.**
liquidglass started as a fork of [glisse](https://github.com/0kzh/glisse) by Kelvin Zhang, and the components and props are the same. Change your imports, and rename `data-glisse-backdrop` to `data-liquidglass-backdrop`. If you set `--lg-glass`, set `--lg-glass-tinted` and `--lg-transparency` instead.

## License

MIT. Copyright Kelvin Zhang and Moein Saharkhiz.

liquidglass is an independent project. It isn't affiliated with or endorsed by Apple. Apple, iOS and Liquid Glass are trademarks of Apple Inc.

<div align="center">
<sub>If liquidglass saves you time, a ⭐ helps others find it.</sub>
</div>
