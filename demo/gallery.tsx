import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ActionSheet, Alert, Button, ColorWell, ConfirmationDialog, ContextMenu, DatePicker, EditMenu, Glass, Input, Menu, NavigationBar, PageControl, Picker, PickerGroup, Popover, Progress, ScrollEdge, SearchField, SegmentedControl, Sheet, Sidebar, Slider, Spinner, Stepper, Switch, TabBar, TabBarAccessory, TabBarSearch, Toolbar, ToolbarGroup,
} from "../dist/index.js";
import { icons, stroke, useCopied } from "./shared";

function Buttons() {
  return (
    <div className="stack">
      <div className="line">
        <Button size="small">Small</Button>
        <Button>Regular</Button>
        <Button size="large">Large</Button>
      </div>
      <div className="line">
        <Button variant="filled">Filled</Button>
        <Button destructive>Delete</Button>
        <Button aria-label="Add" size="large" icon={stroke(icons.plus)} />
      </div>
      <div className="line">
        <Button icon={stroke(icons.plus)}>Add</Button>
        <Button aria-label="Add" icon={stroke(icons.plus)} />
        <Button aria-label="Add" shape="circle" icon={stroke(icons.plus)} />
      </div>
    </div>
  );
}

function Disabled() {
  return (
    <div className="stack wide">
      <div className="line">
        <Button disabled>Save</Button>
        <Button variant="filled" disabled>Send</Button>
        <Switch aria-label="Roaming" defaultChecked disabled />
        <Menu aria-label="File" items={[{ label: "Rename" }, { label: "Move", disabled: true }, { label: "Delete", destructive: true, disabled: true }]} />
      </div>
      <Slider aria-label="Brightness" defaultValue={40} disabled />
    </div>
  );
}

function MenuDemo() {
  const [sort, setSort] = useState("Name");
  const choice = (label: string) => ({ label, checked: sort === label, keepOpen: true, onSelect: () => setSort(label) });
  return (
    <Menu
      aria-label="Sort"
      label={`Sort by ${sort.toLowerCase()}`}
      icon={stroke(icons.sort)}
      trigger={{ size: "large" }}
      items={[
        { heading: "Sort by" },
        choice("Name"),
        choice("Date"),
        choice("Size"),
        "separator",
        { icon: stroke(icons.share), label: "Share", items: [{ label: "Copy link" }, { label: "Message" }, { label: "Mail" }] },
        { icon: stroke(icons.trash), label: "Delete", destructive: true },
      ]}
    />
  );
}

function ConfirmationDialogDemo() {
  const [last, setLast] = useState("Nothing chosen yet");
  return (
    <div className="line">
      <ConfirmationDialog
        label="Options"
        title="Delete this shipment?"
        message="This can't be undone."
        trigger={{ size: "large" }}
        actions={[
          { label: "Archive", onSelect: () => setLast("Archived") },
          { label: "Duplicate", onSelect: () => setLast("Duplicated") },
          { label: "Delete", role: "destructive", onSelect: () => setLast("Deleted") },
          { label: "Cancel", role: "cancel", onSelect: () => setLast("Cancelled") },
        ]}
      />
      <span className="popover-text">{last}</span>
    </div>
  );
}

function PopoverDemo() {
  const [brightness, setBrightness] = useState(65);
  return (
    <div className="line">
      <Popover aria-label="Display" label="Display" icon={stroke(icons.sliders)} trigger={{ size: "large" }} style={{ "--lg-popover-width": "270px" } as CSSProperties}>
        <div className="popover-body">
          <div className="popover-title">Display</div>
          <label className="row small">Brightness <span>{brightness}%</span></label>
          <Slider aria-label="Brightness" value={brightness} min={0} max={100} onValueChange={setBrightness} />
          <label className="row small">True Tone <Switch aria-label="True Tone" defaultChecked /></label>
        </div>
      </Popover>
      <Popover aria-label="About brightness" icon={stroke(icons.info)} trigger={{ size: "large" }} style={{ "--lg-popover-width": "230px" } as CSSProperties}>
        <p className="popover-text">It opens below its trigger, or above when there isn't room, and the arrow keeps pointing at it.</p>
      </Popover>
    </div>
  );
}

function Hold() {
  const [view, setView] = useState("Icons");
  const choice = (label: string) => ({ label, checked: view === label, keepOpen: true, onSelect: () => setView(label) });
  return (
    <ContextMenu
      aria-label="Note"
      items={[
        { icon: stroke(icons.copy), label: "Copy" },
        { icon: stroke(icons.share), label: "Share" },
        "separator",
        { heading: "View as" },
        choice("Icons"),
        choice("List"),
        "separator",
        { icon: stroke(icons.trash), label: "Delete", destructive: true },
      ]}
    >
      <Glass className="hold">Hold me</Glass>
    </ContextMenu>
  );
}

function Editing() {
  const text = useRef<HTMLParagraphElement>(null);
  const [anchor, setAnchor] = useState<Range | null>(null);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState("");
  const selection = () => {
    const picked = window.getSelection();
    const range = picked && picked.rangeCount && !picked.isCollapsed ? picked.getRangeAt(0) : null;
    if (range && text.current?.contains(range.commonAncestorContainer)) {
      setAnchor(range);
      setOpen(true);
    } else setOpen(false);
  };
  const act = (name: string, run?: () => void) => ({ label: name, onSelect: () => { run?.(); setDone(name); } });
  return (
    <div className="stack">
      <p ref={text} className="edit-text" onMouseUp={() => setTimeout(selection)} onKeyUp={selection}>
        Select some of this text, and the menu comes up over it.
      </p>
      <EditMenu
        anchor={anchor}
        open={open}
        onOpenChange={setOpen}
        items={[
          act("Cut"),
          act("Copy", () => void navigator.clipboard?.writeText(String(window.getSelection())).catch(() => {})),
          act("Paste"),
          act("Select All", () => { const picked = window.getSelection(); if (text.current && picked) picked.selectAllChildren(text.current); }),
          act("Look Up"),
          act("Translate"),
          act("Share…"),
        ]}
      />
      <span className="edit-done" aria-live="polite">{done ? `Chose ${done}` : "\u00a0"}</span>
    </div>
  );
}

function Dates() {
  const [date, setDate] = useState(() => new Date());
  return (
    <div className="rows">
      <div className="row">Delivery <DatePicker aria-label="Delivery" value={date} onValueChange={setDate} /></div>
      <div className="row">Pickup <DatePicker mode="dateAndTime" aria-label="Pickup" value={date} onValueChange={setDate} /></div>
      <div className="row">Alarm <DatePicker mode="time" aria-label="Alarm" value={date} onValueChange={setDate} /></div>
    </div>
  );
}

function Switches() {
  return (
    <div className="rows">
      <label className="row">Wi-Fi <Switch aria-label="Wi-Fi" defaultChecked /></label>
      <label className="row">Bluetooth <Switch aria-label="Bluetooth" /></label>
    </div>
  );
}

const speaker = {
  quiet: "M4 10v4h3l4 3V7l-4 3H4z",
  loud: "M4 10v4h3l4 3V7l-4 3H4zM15 9a4 4 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11",
};

function SliderDemo() {
  const [value, setValue] = useState(40);
  const [level, setLevel] = useState(6);
  return (
    <div className="stack wide">
      <div className="wide">
        <Slider aria-label="Volume" value={value} min={0} max={100} onValueChange={setValue} />
        <output className="readout">{Math.round(value)}</output>
      </div>
      <div className="wide">
        <Slider
          aria-label="Level"
          value={level}
          min={0}
          max={10}
          step={1}
          ticks
          minimumIcon={stroke(speaker.quiet)}
          maximumIcon={stroke(speaker.loud)}
          onValueChange={setLevel}
        />
        <output className="readout">{level}</output>
      </div>
    </div>
  );
}

function Segments() {
  return <SegmentedControl aria-label="Kind" className="wide" items={[{ value: "b", label: "Boxes" }, { value: "p", label: "Pallets" }, { value: "s", label: "Skids" }]} defaultValue="b" />;
}

function Steps() {
  const [count, setCount] = useState(3);
  return (
    <div className="stack wide">
      <div className="line between">
        <Stepper aria-label="Count" value={count} min={0} max={10} onValueChange={setCount} />
        <div className="line">
          <Spinner size="small" />
          <Spinner />
          <Spinner size="large" />
        </div>
      </div>
      <Progress aria-label="Progress" value={count / 10} />
      <output className="readout">{count} of 10</output>
    </div>
  );
}

function Colors() {
  const [color, setColor] = useState("#ff9500");
  return (
    <div className="stack center">
      <ColorWell aria-label="Fill" value={color} onValueChange={setColor} swatches={["#ff3b30", "#ff9500", "#34c759", "#007aff", "#af52de"]} />
      <output className="readout">{color}</output>
    </div>
  );
}

function Pages() {
  const [page, setPage] = useState(1);
  return (
    <div className="stack center">
      <PageControl aria-label="Photos" count={12} value={page} onValueChange={setPage} />
      <output className="readout">Page {page + 1} of 12</output>
    </div>
  );
}

const FRUIT = ["Apple", "Apricot", "Banana", "Cherry", "Fig", "Grape", "Lemon", "Mango", "Melon", "Orange", "Peach", "Pear", "Plum"].map((name) => ({ value: name.toLowerCase(), label: name }));
const two = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => ({ value: two(i), label: two(i) }));
const MINUTES = Array.from({ length: 60 }, (_, i) => ({ value: two(i), label: two(i) }));

function Wheels() {
  const [fruit, setFruit] = useState("mango");
  const [hour, setHour] = useState("09");
  const [minute, setMinute] = useState("41");
  return (
    <div className="stack wide">
      <PickerGroup>
        <Picker aria-label="Hour" items={HOURS} value={hour} onValueChange={setHour} />
        <Picker aria-label="Minute" items={MINUTES} value={minute} onValueChange={setMinute} />
      </PickerGroup>
      <Picker aria-label="Fruit" rows={3} items={FRUIT} value={fruit} onValueChange={setFruit} />
      <output className="readout">{hour}:{minute}, {fruit}</output>
    </div>
  );
}

function AlertDemo() {
  const [open, setOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [answer, setAnswer] = useState("");
  return (
    <div className="stack center">
      <Button size="large" onClick={() => setOpen(true)}>Show alert</Button>
      <Button size="large" onClick={() => setRenaming(true)}>Rename…</Button>
      <output className="readout">{answer || " "}</output>
      <Alert
        open={renaming}
        onOpenChange={setRenaming}
        title="Rename shipment"
        message="Enter a new name."
        fields={[{ placeholder: "Name", defaultValue: "Pallet 12" }]}
        actions={[
          { label: "Cancel", role: "cancel" },
          { label: "Save", preferred: true, onSelect: ([name]) => setAnswer(`Renamed to ${name}`) },
        ]}
      />
      <Alert
        open={open}
        onOpenChange={setOpen}
        title="Delete shipment?"
        message="This can't be undone."
        actions={[
          { label: "Cancel", role: "cancel", onSelect: () => setAnswer("Kept it") },
          { label: "Delete", role: "destructive", onSelect: () => setAnswer("Deleted") },
        ]}
      />
    </div>
  );
}

function ActionSheetDemo() {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  return (
    <div className="stack center">
      <Button size="large" onClick={() => setOpen(true)}>Show action sheet</Button>
      <output className="readout">{answer || " "}</output>
      <ActionSheet
        open={open}
        onOpenChange={setOpen}
        title="Delete shipment?"
        message="Archiving keeps it for 30 days."
        actions={[
          { label: "Delete", role: "destructive", onSelect: () => setAnswer("Deleted") },
          { label: "Archive", onSelect: () => setAnswer("Archived") },
          { label: "Cancel", role: "cancel", onSelect: () => setAnswer("Kept it") },
        ]}
      />
    </div>
  );
}

function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="filled" size="large" onClick={() => setOpen(true)}>Open sheet</Button>
      <Sheet aria-label="Example sheet" open={open} onOpenChange={setOpen}>
        <div className="sheet-body">
          <h3>A real sheet</h3>
          <p>It floats as glass at half height and turns opaque at full height. Drag it up from anywhere, or down to dismiss it.</p>
          <Button variant="filled" size="large" onClick={() => setOpen(false)}>Done</Button>
        </div>
      </Sheet>
    </>
  );
}

function Fields() {
  return (
    <div className="stack wide">
      <SearchField aria-label="Search" placeholder="Search" />
      <SearchField aria-label="Search the library" placement="toolbar" />
      <Input aria-label="Name" placeholder="Name" />
    </div>
  );
}

function Tabs() {
  const [small, setSmall] = useState(false);
  const [unread, setUnread] = useState(3);
  return (
    <div className="stack center wide">
      <div className="tabs-demo">
        <TabBar
          aria-label="Example tabs"
          defaultValue="swatches"
          minimized={small}
          onExpand={() => setSmall(false)}
          items={[
            { value: "swatches", label: "Swatches", icon: stroke(icons.swatch, 2) },
            { value: "search", label: "Search", icon: stroke(icons.search, 2) },
            { value: "settings", label: "Settings", icon: stroke(icons.gear, 2), badge: unread },
          ]}
        />
      </div>
      <label className="row small">Minimized <Switch aria-label="Minimized" checked={small} onCheckedChange={setSmall} /></label>
      <label className="row small">Badge <Stepper aria-label="Badge" value={unread} min={0} max={120} onValueChange={setUnread} /></label>
    </div>
  );
}

function Accessory() {
  const [small, setSmall] = useState(false);
  const [playing, setPlaying] = useState(true);
  return (
    <div className="stack center wide">
      <div className="accessory-demo" data-small={small ? "" : undefined}>
        <TabBarAccessory aria-label="Now playing" placement={small ? "inline" : "above"}>
          <span className="accessory-art" />
          <span className="accessory-title">Blue in Green</span>
          <Button aria-label={playing ? "Pause" : "Play"} size="small" icon={stroke(playing ? icons.pause : icons.play, 2)} onClick={() => setPlaying(!playing)} />
        </TabBarAccessory>
        <TabBar
          aria-label="Accessory tabs"
          defaultValue="swatches"
          minimized={small}
          onExpand={() => setSmall(false)}
          items={[
            { value: "swatches", label: "Swatches", icon: stroke(icons.swatch, 2) },
            { value: "search", label: "Search", icon: stroke(icons.search, 2) },
            { value: "settings", label: "Settings", icon: stroke(icons.gear, 2) },
          ]}
        />
      </div>
      <label className="row small">Minimized <Switch aria-label="Minimized accessory" checked={small} onCheckedChange={setSmall} /></label>
    </div>
  );
}

function SidebarDemo() {
  const [value, setValue] = useState("inbox");
  const [open, setOpen] = useState(true);
  const titles: Record<string, string> = { inbox: "Inbox", drafts: "Drafts", sent: "Sent", trash: "Trash", receipts: "Receipts", travel: "Travel" };
  return (
    <div className="sidebar-demo">
      <p className="sidebar-title" aria-live="polite">{titles[value]}</p>
      {open ? null : <Button className="sidebar-show" aria-label="Show sidebar" size="large" icon={stroke(icons.columns)} onClick={() => setOpen(true)} />}
      <Sidebar
        aria-label="Mailboxes"
        open={open}
        value={value}
        onValueChange={setValue}
        header={
          <>
            <strong>Mail</strong>
            <Button aria-label="Hide sidebar" size="small" icon={stroke(icons.columns)} onClick={() => setOpen(false)} />
          </>
        }
        items={[
          { value: "inbox", label: "Inbox", icon: stroke(icons.inbox), badge: 3 },
          { value: "drafts", label: "Drafts", icon: stroke(icons.doc) },
          { value: "sent", label: "Sent", icon: stroke(icons.send) },
          { value: "trash", label: "Trash", icon: stroke(icons.trash) },
          {
            heading: "Folders",
            collapsible: true,
            items: [
              { value: "receipts", label: "Receipts", icon: stroke(icons.folder) },
              { value: "travel", label: "Travel", icon: stroke(icons.folder) },
            ],
          },
        ]}
      />
    </div>
  );
}

function SearchTab() {
  const [searching, setSearching] = useState(false);
  return (
    <div className="stack center wide">
      <div className="tabs-demo">
        <TabBarSearch
          tabsLabel="Example tabs"
          defaultValue="swatches"
          searching={searching}
          onSearchingChange={setSearching}
          placeholder="Search swatches"
          items={[
            { value: "swatches", label: "Swatches", icon: stroke(icons.swatch, 2) },
            { value: "settings", label: "Settings", icon: stroke(icons.gear, 2) },
          ]}
        />
      </div>
    </div>
  );
}

function Bar() {
  const [edge, setEdge] = useState("uniform");
  return (
    <div className="scroll-demo" tabIndex={0} role="region" aria-label="Scroll under the toolbar">
      <Toolbar aria-label="Example" edge={edge as "uniform" | "soft" | "none"}>
        <ToolbarGroup aria-label="Actions">
          <Button aria-label="Add" icon={stroke(icons.plus)} />
          <Button aria-label="Share" icon={stroke(icons.share)} />
        </ToolbarGroup>
        <SegmentedControl aria-label="Edge" value={edge} onValueChange={setEdge} items={[{ value: "uniform", label: "Uniform" }, { value: "soft", label: "Soft" }, { value: "none", label: "None" }]} />
      </Toolbar>
      <div className="scroll-fill">
        {["Scroll", "under", "the", "toolbars"].map((word) => <p key={word}>{word}</p>)}
      </div>
      <Toolbar aria-label="Message" placement="bottom">
        <ToolbarGroup aria-label="File">
          <Button aria-label="Copy" icon={stroke(icons.copy)} />
          <Button aria-label="Delete" icon={stroke(icons.trash)} />
          <Button aria-label="Share" icon={stroke(icons.share)} />
        </ToolbarGroup>
        <ToolbarGroup aria-label="More actions">
          <Button aria-label="More" icon={stroke(icons.more, 3)} />
        </ToolbarGroup>
      </Toolbar>
    </div>
  );
}

function Navigation() {
  return (
    <div className="scroll-demo" tabIndex={0} role="region" aria-label="Scroll under the navigation bar">
      <NavigationBar
        level={3}
        title="Inbox"
        subtitle="3 unread"
        onBack={() => {}}
        trailing={
          <ToolbarGroup aria-label="Actions">
            <Button aria-label="Share" icon={stroke(icons.share)} />
            <Button aria-label="Add" icon={stroke(icons.plus)} />
          </ToolbarGroup>
        }
      />
      <div className="scroll-fill">
        {["Scroll", "and the", "title moves", "into the bar"].map((word) => <p key={word}>{word}</p>)}
      </div>
    </div>
  );
}

function Edge() {
  const [edge, setEdge] = useState("uniform");
  return (
    <div className="edge-demo">
      <div className="scroll-demo" tabIndex={0} role="region" aria-label="Scroll under the bottom bar">
        <div className="scroll-fill">
          {["Scroll", "and it frosts", "under the", "bar below"].map((word) => <p key={word}>{word}</p>)}
        </div>
        <ScrollEdge edge={edge as "uniform" | "soft"} size={84} />
      </div>
      <div className="edge-bar">
        <SegmentedControl aria-label="Edge" value={edge} onValueChange={setEdge} items={[{ value: "uniform", label: "Uniform" }, { value: "soft", label: "Soft" }]} />
      </div>
    </div>
  );
}

interface Tile {
  title: string;
  how: string;
  demo: ReactNode;
  code: string;
  wide?: boolean;
  bare?: boolean;
}

const TILES: Tile[] = [
  {
    title: "Button",
    how: "Press and hold, then let go. It swells, then dips past its size as it settles.",
    demo: <Buttons />,
    code: `<Button size="large">Large</Button>
<Button variant="filled">Filled</Button>
<Button destructive>Delete</Button>
<Button icon={<PlusIcon />}>Add</Button>
<Button aria-label="Add" icon={<PlusIcon />} />
<Button aria-label="Add" shape="circle" icon={<PlusIcon />} />`,
  },
  {
    title: "Menu",
    how: "The pill itself stretches into the menu. Try the choices: it stays open. Share opens a second card over it.",
    demo: <MenuDemo />,
    code: `<Menu
  aria-label="Sort"
  label="Sort by name"
  items={[
    { heading: "Sort by" },
    { label: "Name", checked: sort === "name", keepOpen: true, onSelect: () => setSort("name") },
    { label: "Date", checked: sort === "date", keepOpen: true, onSelect: () => setSort("date") },
    "separator",
    { label: "Share", items: [{ label: "Copy link", onSelect: copy }, { label: "Message", onSelect: message }] },
    { label: "Delete", destructive: true, onSelect: remove },
  ]}
/>`,
  },
  {
    title: "ContextMenu",
    how: "Hold it down, or right-click it.",
    demo: <Hold />,
    code: `<ContextMenu
  aria-label="Note"
  items={[
    { label: "Copy", onSelect: copy },
    { heading: "View as" },
    { label: "Icons", checked: view === "icons", keepOpen: true, onSelect: () => setView("icons") },
    { label: "List", checked: view === "list", keepOpen: true, onSelect: () => setView("list") },
    "separator",
    { label: "Delete", destructive: true, onSelect: remove },
  ]}
>
  <Glass>Hold me</Glass>
</ContextMenu>`,
  },
  {
    title: "Popover",
    how: "Opens out of its trigger with an arrow. Press outside or Escape to close; scroll the page and it follows.",
    demo: <PopoverDemo />,
    code: `<Popover aria-label="Display" label="Display" icon={<SlidersIcon />}>
  <Slider aria-label="Brightness" value={brightness} onValueChange={setBrightness} />
</Popover>

<Popover aria-label="About brightness" icon={<InfoIcon />} side="top" arrow={false}>
  It opens below its trigger, or above when there isn't room.
</Popover>`,
  },
  {
    title: "EditMenu",
    how: "Select some text. Narrow the window and the menu pages, with a chevron at each end.",
    demo: <Editing />,
    code: `<EditMenu
  anchor={range} // the selection's Range, or a rect: it follows the page as it scrolls
  open={open}
  onOpenChange={setOpen}
  items={[
    { label: "Cut", onSelect: cut },
    { label: "Copy", onSelect: copy },
    { label: "Paste", onSelect: paste },
    { label: "Select All", onSelect: selectAll },
  ]}
/>`,
  },
  {
    title: "ConfirmationDialog",
    how: "A popover with pill actions. Choose one, or press outside or Escape to cancel.",
    demo: <ConfirmationDialogDemo />,
    code: `<ConfirmationDialog
  label="Options"
  title="Delete this shipment?"
  message="This can't be undone."
  actions={[
    { label: "Archive", onSelect: archive },
    { label: "Delete", role: "destructive", onSelect: remove },
    { label: "Cancel", role: "cancel" },
  ]}
/>`,
  },
  {
    title: "Switch",
    how: "Tap it, or hold the thumb: it lifts as clear glass.",
    demo: <Switches />,
    code: `<Switch aria-label="Wi-Fi" defaultChecked />
<Switch aria-label="Bluetooth" checked={on} onCheckedChange={setOn} />`,
  },
  {
    title: "Slider",
    how: "Hold the thumb and drag. It turns into a lens over the track; the second has ticks and end icons.",
    demo: <SliderDemo />,
    code: `<Slider aria-label="Volume" value={value} min={0} max={100} onValueChange={setValue} />

// Marks at each step, and icons at the ends:
<Slider aria-label="Level" min={0} max={10} step={1} ticks minimumIcon={<SpeakerLow />} maximumIcon={<SpeakerHigh />} />`,
  },
  {
    title: "SegmentedControl",
    how: "Tap a choice, or hold the thumb and drag: it lifts as clear glass.",
    demo: <Segments />,
    code: `<SegmentedControl
  aria-label="Kind"
  defaultValue="boxes"
  items={[
    { value: "boxes", label: "Boxes" },
    { value: "pallets", label: "Pallets" },
    { value: "skids", label: "Skids" },
  ]}
/>`,
  },
  {
    title: "Stepper, Progress, Spinner",
    how: "The stepper drives the bar; the spinner comes in iOS's three sizes.",
    demo: <Steps />,
    code: `<Stepper aria-label="Count" value={count} min={0} max={10} onValueChange={setCount} />
<Progress aria-label="Progress" value={count / 10} />
<Spinner size="small" />  {/* or "regular" (the default) or "large" */}`,
  },
  {
    title: "ColorWell",
    how: "Tap the ring to open the picker: a grid, a spectrum, or sliders, and an opacity slider.",
    demo: <Colors />,
    code: `<ColorWell aria-label="Fill" value={color} onValueChange={setColor} />`,
  },
  {
    title: "DatePicker",
    how: "Tap the date: the calendar grows out of it. Pick a day, or tap outside to close. Tap the time: three wheels do.",
    demo: <Dates />,
    code: `<DatePicker aria-label="Delivery" value={date} onValueChange={setDate} />
<DatePicker mode="dateAndTime" aria-label="Pickup" value={date} onValueChange={setDate} />
<DatePicker mode="time" aria-label="Alarm" value={date} onValueChange={setDate} />`,
  },
  {
    title: "PageControl",
    how: "Dots on iOS's frosted capsule; past eight pages the end dots shrink. Click one or use the arrow keys.",
    demo: <Pages />,
    code: `<PageControl aria-label="Photos" count={12} value={page} onValueChange={setPage} />`,
  },
  {
    title: "Picker",
    how: "Flick or drag a wheel, use the arrow keys, or type a row's first letters. Two wheels in a PickerGroup share one capsule.",
    demo: <Wheels />,
    code: `<PickerGroup>
  <Picker aria-label="Hour" items={hours} value={hour} onValueChange={setHour} />
  <Picker aria-label="Minute" items={minutes} value={minute} onValueChange={setMinute} />
</PickerGroup>
<Picker aria-label="Fruit" rows={3} items={fruit} value={pick} onValueChange={setPick} />`,
  },
  {
    title: "Alert",
    how: "A modal question with pill buttons. Add fields for an answer; Return chooses the filled, preferred action.",
    demo: <AlertDemo />,
    code: `<Alert
  open={open}
  onOpenChange={setOpen}
  title="Delete shipment?"
  message="This can't be undone."
  actions={[
    { label: "Cancel", role: "cancel" },
    { label: "Delete", role: "destructive", onSelect: remove },
  ]}
/>

<Alert
  open={renaming}
  onOpenChange={setRenaming}
  title="Rename shipment"
  fields={[{ placeholder: "Name", defaultValue: shipment.name }]}
  actions={[
    { label: "Cancel", role: "cancel" },
    { label: "Save", preferred: true, onSelect: ([name]) => rename(name) },
  ]}
/>`,
  },
  {
    title: "ActionSheet",
    how: "Choices as pills in the alert's glass card, with Cancel last. Tap outside to cancel.",
    demo: <ActionSheetDemo />,
    code: `<ActionSheet
  open={open}
  onOpenChange={setOpen}
  title="Delete shipment?"
  actions={[
    { label: "Delete", role: "destructive", onSelect: remove },
    { label: "Archive", onSelect: archive },
    { label: "Cancel", role: "cancel" },
  ]}
/>`,
  },
  {
    title: "Sheet",
    how: "Drag its handle between half and full height, or down to dismiss.",
    demo: <SheetDemo />,
    code: `<Sheet aria-label="Details" open={open} onOpenChange={setOpen}>
  {details}
</Sheet>`,
  },
  {
    title: "SearchField, Input",
    how: "Text fields set in glass. The toolbar one is the field iOS floats in the bottom toolbar.",
    demo: <Fields />,
    code: `<SearchField aria-label="Search" placeholder="Search" />
<SearchField aria-label="Search the library" placement="toolbar" />
<Input aria-label="Name" placeholder="Name" />`,
  },
  {
    title: "Disabled",
    how: "As on iOS, glass stays glass and only the label greys. Filled buttons give up their colour.",
    demo: <Disabled />,
    code: `<Button disabled>Save</Button>
<Button variant="filled" disabled>Send</Button>
<Switch aria-label="Roaming" defaultChecked disabled />
<Menu aria-label="File" items={[{ label: "Move", disabled: true }]} />
<Slider aria-label="Brightness" defaultValue={40} disabled />`,
  },
  {
    title: "TabBar",
    how: "Drag across the tabs and the lens follows your finger. A count on an item's badge shows red on its icon.",
    demo: <Tabs />,
    wide: true,
    code: `<TabBar
  aria-label="Sections"
  value={tab}
  onValueChange={setTab}
  minimized={scrolledDown}
  onExpand={() => setScrolledDown(false)}
  items={[
    { value: "swatches", label: "Swatches", icon: <SwatchIcon /> },
    { value: "search", label: "Search", icon: <SearchIcon /> },
    { value: "settings", label: "Settings", icon: <GearIcon />, badge: 3 },
  ]}
/>`,
  },
  {
    title: "TabBarAccessory",
    how: "The capsule over the tab bar. Turn on Minimized and it slides in beside the shrunk bar.",
    demo: <Accessory />,
    wide: true,
    code: `<TabBarAccessory aria-label="Now playing" placement={minimized ? "inline" : "above"}>
  <Artwork />
  <span>Blue in Green</span>
  <Button aria-label="Pause" size="small" icon={<PauseIcon />} />
</TabBarAccessory>
<TabBar minimized={minimized} onExpand={() => setMinimized(false)} items={items} />`,
  },
  {
    title: "TabBarSearch",
    how: "Tap the circle: it grows into the search field and the tabs fold into the icon you came from. Tap that icon, or press Escape, to go back.",
    demo: <SearchTab />,
    wide: true,
    code: `<TabBarSearch
  tabsLabel="Sections"
  value={tab}
  onValueChange={setTab}
  searching={searching}
  onSearchingChange={setSearching}
  query={query}
  onQueryChange={setQuery}
  items={[
    { value: "swatches", label: "Swatches", icon: <SwatchIcon /> },
    { value: "settings", label: "Settings", icon: <GearIcon /> },
  ]}
/>`,
  },
  {
    title: "Toolbar",
    how: "Scroll this panel, and compare the three edges. The bottom bar floats as Mail's does, with nothing frosted under it. Arrow keys move between the actions.",
    demo: <Bar />,
    wide: true,
    bare: true,
    code: `<Toolbar aria-label="Notes" edge="uniform">
  <ToolbarGroup aria-label="Actions">
    <Button>Share</Button>
    <Button>Edit</Button>
  </ToolbarGroup>
</Toolbar>
{/* …what scrolls… */}
<Toolbar aria-label="Message" placement="bottom">
  <ToolbarGroup aria-label="File">
    <Button aria-label="Delete" icon={<TrashIcon />} />
    <Button aria-label="Share" icon={<ShareIcon />} />
  </ToolbarGroup>
  <ToolbarGroup aria-label="More actions">
    <Button aria-label="More" icon={<MoreIcon />} />
  </ToolbarGroup>
</Toolbar>`,
  },
  {
    title: "ScrollEdge",
    how: "Scroll this panel. Where a bar floats over the content, a frosted band fades in beneath it.",
    demo: <Edge />,
    wide: true,
    bare: true,
    code: `<div className="screen" style={{ overflowY: "auto" }}>
  {content}
  <ScrollEdge edge="uniform" />
</div>
<TabBar aria-label="Sections" items={items} />`,
  },
  {
    title: "NavigationBar",
    how: "Scroll this panel. The large title and its subtitle slide under the bar and their small twins fade into the middle.",
    demo: <Navigation />,
    wide: true,
    bare: true,
    code: `<NavigationBar
  title="Inbox"
  subtitle="3 unread"
  onBack={goBack}
  trailing={
    <ToolbarGroup aria-label="Actions">
      <Button aria-label="Share" icon={<ShareIcon />} />
    </ToolbarGroup>
  }
/>`,
  },
  {
    title: "Sidebar",
    how: "Choose a mailbox, fold Folders away, or hide the sidebar with its button. Arrow keys move between the rows.",
    demo: <SidebarDemo />,
    wide: true,
    bare: true,
    code: `<Sidebar
  aria-label="Mailboxes"
  open={open}
  value={mailbox}
  onValueChange={setMailbox}
  header={<strong>Mail</strong>}
  items={[
    { value: "inbox", label: "Inbox", icon: <InboxIcon />, badge: 3 },
    { value: "drafts", label: "Drafts", icon: <DraftIcon /> },
    {
      heading: "Folders",
      collapsible: true,
      items: [{ value: "travel", label: "Travel", icon: <FolderIcon /> }],
    },
  ]}
/>`,
  },
];

export function Gallery() {
  const [shown, setShown] = useState<Tile | null>(null);
  const [open, setOpen] = useState(false);
  const [copied, copy] = useCopied();
  return (
    <div className="gallery">
      {TILES.map((tile, index) => (
        <article key={tile.title} className="tile" data-wide={tile.wide || undefined}>
          <div className="stage" data-bare={tile.bare || undefined} style={{ "--x": `${(index * 37) % 100}%`, "--y": `${(index * 61) % 100}%` } as never}>
            {tile.demo}
          </div>
          <div className="tile-text">
            <div>
              <h3>{tile.title}</h3>
              <p>{tile.how}</p>
            </div>
            <Button size="small" onClick={() => { setShown(tile); setOpen(true); }} aria-label={`Code for ${tile.title}`}>Code</Button>
          </div>
        </article>
      ))}
      <Sheet aria-label={shown ? `Code for ${shown.title}` : "Code"} open={open} onOpenChange={setOpen}>
        <div className="sheet-body code-sheet">
          <div className="code-head">
            <h3>{shown?.title}</h3>
            <Button size="small" onClick={() => copy(shown?.code ?? "")}>{copied ? "Copied" : "Copy"}</Button>
          </div>
          <pre><code>{shown?.code}</code></pre>
        </div>
      </Sheet>
    </div>
  );
}
