# Migrate from Forge 1 to Forge 2

This guide covers `wss3-forge` **3.1.x to 3.2.x**. In the package version, `3` is the WSS generation, `1` or `2` is the Forge generation, and the final number is the patch. It compares the published 3.1.3 package with the Forge 2 source intended for 3.2.0.

Forge 2 consolidates overlapping components and adds composable controls. Migrate in a branch and let TypeScript identify remaining old imports and props. The installed package version is the authority for an application's exact API.

## Upgrade sequence

1. Record your current version, copy any local theme preset, and create a branch. If you are staying on Forge 1 for now, pin `3.1.3` or `~3.1.3`. A caret range such as `^3.1.3` permits npm to select 3.2.0 automatically because npm interprets the version as standard semver.
2. Install `wss3-forge@3.2.0` (or use `~3.2.0` after migration) and keep `react` and `react-dom` on supported versions. Install an optional primitive peer only when you import its entry point.
3. Keep one `ForgeProvider` at the application root and import `wss3-forge/styles` once. The `styles/animations.css` and `styles/motion.css` subpaths remain available. Import `styles/typeset.css` only when using Typeset styling.
4. Replace removed imports using the table below. Then update their props and values using the examples that follow. A rename alone is insufficient for sidebars, tables, dialogs and progress.
5. Run the application's type check, tests and a production build. Exercise the affected routes, including keyboard navigation, mobile overlays and light and dark themes.
6. If you installed the Forge agent skill, run `npx wss3-forge upgrade` and `npx wss3-forge doctor`.

## Removed and consolidated root exports

| Forge 1 export | Forge 2 replacement | Migration work |
| --- | --- | --- |
| `AppSidebar` | `Sidebar` | Configured `sections` still work. For composed navigation, wrap `Sidebar` in `SidebarProvider` and use its parts. Review collapse, header action and mobile behavior. |
| `Dropdown` | `DropdownMenu` | Rename the configured action menu import. Its `trigger`, `items` and `categories` pattern remains. Use `Select` for a stored field value. |
| `CommandBar` | `Command` and `CommandDialog` | Move palette content to `Command` and open it through `CommandDialog`. |
| `Modal` | `Dialog` and its parts | Replace `open` and `onClose` with `Dialog`'s `open` or `defaultOpen` and `onOpenChange`. Put content in `DialogContent`. |
| `ConfirmDialog` | `AlertDialog` and its parts | Use `AlertDialog` for confirmation and destructive actions. Keep a single dismissal action. |
| `SimpleTable` | `Table` | Its `headers` and `rows` shorthand is supported by `Table`. Use `data` and `columns` when you need sorting, search or row actions. |
| `DateRangePicker` | `DatePicker mode="range"` | Keep the `{ start, end }` value and change callback. Use `startName` and `endName` for form submission. |
| `RangeSlider` | `Slider` | Pass a `[min, max]` tuple as `value` or `defaultValue`. Keep range-specific labels and constraints where needed. |
| `ProgressBar` | `Progress` | Use `value`, optionally `min` and `max`; compose `ProgressLabel` and `ProgressValue` for visible text. `ProgressRing` remains available. |
| `Banner`, `AnnouncementBanner` | `Alert` | Compose `AlertTitle`, `AlertDescription` and optional `AlertAction`; use `dismissible` and `onDismiss` for a close action. |
| `IconButton` | `Button` | Use an icon size such as `size="icon"`, an icon child or `icon` prop, and an accessible name. |
| `ImageCard` | `Card` | Compose `CardHeader`, content and footer around the image. `ImageGallery` remains for collections. |
| `StatCard` | `KpiCard` | Map the metric, delta and optional sparkline to the `KpiCard` props. |
| `SegmentedControl` | `Pills` | Use the controlled `value` and `onChange` contract. Use `Tabs` for panels with tab semantics. |
| `DonutChart` | `PieChart variant="donut"` | Move data and legend settings to the current pie chart API. |
| `OTPInput`, `PINInput` | `InputOTP` and its parts | Compose groups and slots to match the code length. |
| `SelectDropdown` | `Select` | Pass `options` for the configured form, or compose Select parts. |
| `SidePanel`, `BottomSheet` | `Sheet` or `Drawer` | Use Sheet for side panels; use Drawer for a swipeable surface. |
| `GroupInput`, `InputAddon`, `InputWithAddons` | `InputGroup` and its parts | Put text, buttons and inputs in the shared group anatomy. |
| `EmptyState` | `Empty` and its parts | Compose its title, description, media and actions. |
| `SimplePagination` | `Pagination` | Use the current page control and its parts. |
| `MiniAudioPlayer` | `AudioPlayer` | Select the compact layout with the current player props. |
| `CarouselSlide` | `CarouselItem` | Move slide content into the composable carousel structure. |
| `TopBar` | `Navbar` | Move navigation items and actions to Navbar props. |
| `PillTabs`, `ViewToggle` | `Pills` or `ToggleGroup` | Choose by meaning: one selected view, or independent toggle buttons. |
| `ToastProvider`, `useToast`, `SimpleToast` | `wss3-forge/sonner` or `wss3-forge/base-ui` | Choose one transient feedback adapter and move queue calls to its API. |
| `FormGroup` | `FieldGroup` | Replace the undocumented wrapper with the documented field composition. |
| `LoadingOverlay`, `WebbaThinking` | `Spinner` or `SpinnerIcon` | Compose any surrounding label with Forge typography. |

The following Forge 1 wrappers also have no Forge 2 export: `ActionCard`, `CollapsibleCard`, `HorizontalCard`, `InfoCard`, `ProgressCard`, `IconBox`, `MiniStat`, `StatRow`, `QuoteBox`, `PageHeader`, `Page`, `Section`, `ActionItem`, `TabPanel`, `TabPanels`, `TabsGroup`, `PreviewTabs`, `MessageScrollerRoot` and `LoadingOverlay`. Compose their roles from `Card`, `PageSection`, `Heading`, `Text`, `Collapsible`, `Progress`, `Tabs`, `MessageScroller` and the relevant layout primitives. Their props are not interchangeable. The obsolete `SelectScrollUpButton`, `SelectScrollDownButton`, `DrawerPortal` and `DrawerOverlay` are internal parts now.

`ValueSlider` is consolidated into `Slider`. `StatsCard` is consolidated into `KpiCard`. `AIResponse` has no direct replacement; compose a response with `Message` and its parts. Old companion types such as `DateRangePickerProps`, `ModalState`, `FormGroupProps`, `ToastData`, `ToastType`, `MessageScrollerRootProps`, `MessageScrollerListProps`, `MiniAudioPlayerProps`, `SegmentedControlProps` and `SegmentedOption` are removed with their components. Use the types exported for the replacement component or adapter; do not keep imports solely for those old aliases.

Search all named imports from `wss3-forge` and its optional entry points after upgrading. The compiler will also catch removed types and variant values.

## Sidebar

The configured navigation form remains data driven:

```tsx
import { Sidebar } from 'wss3-forge'

<Sidebar sections={sections} value={activeId} onNavigate={setActiveId} />
```

For application shells with a narrow icon rail and separately composed header, menu and footer, use `SidebarProvider`, `Sidebar` and the exported `Sidebar*` parts. `SidebarProvider` owns expanded state, its mobile sheet and the keyboard shortcut. The composed `collapsible` values are `"offcanvas"`, `"icon"` and `"none"`; the configured `sections` form uses its boolean collapse option. Check the [Sidebar guide](components.md#sidebar) for its two modes and their props.

## Tables

`Table` is the only public table entry. Existing `SimpleTable` callers can keep `headers` and `rows` while changing the component name:

```tsx
<Table headers={['Name', 'Status']} rows={rows} />
```

For sortable records, search and row actions, use its data form:

```tsx
import { Table } from 'wss3-forge'

const columns = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'status', header: 'Status' },
]

<Table data={people} columns={columns} keyField="id" pagination pageSize={10} />
```

Keep `data` as records, not rendered cell arrays. Use `render` on a column for a custom cell. `rowActions` supplies action menu items; `pageSizeOptions` puts the rows-per-page selector inside the table footer. Use `getSubRows` and stable keys for expandable rows. For server data, supply `remote={{ query, onQueryChange, totalRows }}` or `hasNextPage` when the count is unknown. Use `TableRoot` and its parts only when you need low-level markup.

## Date, slider and progress values

```tsx
import { DatePicker, Slider, Progress, ProgressLabel, ProgressValue } from 'wss3-forge'

<DatePicker mode="range" value={range} onChange={setRange} startName="from" endName="to" />
<Slider value={[minimum, maximum]} onValueChange={setInterval} min={0} max={100} />
<Progress value={completed} max={total}>
  <ProgressLabel>Upload</ProgressLabel>
  <ProgressValue />
</Progress>
```

`Progress value={null}` is indeterminate. If an old progress bar used custom color or height, style `Progress` or its track using Forge tokens and component parts. `Slider` also supports a single number for a normal slider. Review its range contract when converting a form field, especially `minDistance`, value labels and native form names.

## Dialogs and feedback

```tsx
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle,
  DialogBody, DialogFooter, DialogClose,
} from 'wss3-forge'

<Dialog>
  <DialogTrigger>Share</DialogTrigger>
  <DialogContent>
    <DialogHeader><DialogTitle>Share project</DialogTitle></DialogHeader>
    <DialogBody>Choose who can access this project.</DialogBody>
    <DialogFooter><DialogClose>Done</DialogClose></DialogFooter>
  </DialogContent>
</Dialog>
```

Use `AlertDialog` for a confirmation. Give destructive actions `Button variant="danger"` or `tone="danger"` with the appropriate visual variant. A dialog or sheet should have only one visible action whose sole purpose is dismissal. `Alert` replaces inline banners; transient notifications use a toast adapter instead. For each optional primitive entry, read that entry's own parts and props rather than mixing root parts across engines.

## Changed props and composition

| Forge 1 usage | Forge 2 usage |
| --- | --- |
| `Accordion multiple`, `defaultExpanded`, `onChange` | `type="multiple"`, `defaultValue`, `onValueChange`. Single mode takes a string; multiple mode takes a string array. |
| `AccordionItem id` as its selection key | `AccordionItem value`. The item can still have an HTML `id`, but selection uses `value`. |
| `AccordionContent forceMount` | `keepMounted`. |
| `Card variant="elevated"` | Choose `default` or `raised` based on the parent surface. `raised` uses the higher surface tier. |
| `Tabs tabs={...}`, `TabPanel` or `TabPanels` | Compose `Tabs`, `TabsList`, `TabsTrigger` and `TabsContent`. |
| `Carousel` direct slide props or `CarouselSlide` | Compose `CarouselContent` and `CarouselItem`. Use `opts` for native Embla loop, alignment and drag options. |
| `Pills selected` or `SegmentedControl` | `Pills value`. Filter mode calls `onChange`; `mode="track"` calls `onValueChange`. |
| `Navbar variant` or `transparent` | `background`, `surface` and `itemsAlignment` where applicable. |
| `Z_INDEX.overlay`, `floatButton` or other old aliases | Current semantic keys such as `blocking` and `floating`. Check the required layer before picking a value. |
| `Calendar` or `DateCalendar` deprecated day-picker navigation/focus props | Use the current calendar mode and navigation API. Remove `fromDate`, `toDate`, `initialFocus` and legacy day event props. |

Value callbacks on Forge's root form fields are now explicit. Change `onChange` to `onValueChange` on `Input`, `Textarea`, `SearchInput`, `Select`, `Combobox`, `MultiCombobox`, `NumberInput`, `PasswordInput`, `PhoneInput`, `TagInput`, `Slider`, `RadioGroup` and `RadioCardGroup`. Change it to `onCheckedChange` on `Checkbox`, `Switch` and `Radio`. Check each callback's value type before forwarding it through an application wrapper. Native change events on lower-level parts can have a different contract.

For controlled overlays, use `onOpenChange` on `Dialog`, `Sheet`, `AlertDialog` and `CommandDialog`; do not forward the old `onClose` prop. Their `defaultOpen` option starts an uncontrolled overlay open.

```tsx
<Accordion type="multiple" defaultValue={['details']} onValueChange={setOpenItems}>
  <AccordionItem value="details" title="Details">Content</AccordionItem>
</Accordion>
```

## Public API and theming checks

- The package adds import paths for `calendar-locales`, `base-ui`, `radix`, `radix/combobox`, `react-aria`, `react-aria/drawer`, `recharts`, `sonner`, and `registry.json`. Import only the adapters you use.
- Forge 2 adds chart families including `CartesianChart`, `AreaChart`, `ComposedChart`, `ScatterChart`, `PieChart`, `RadarChart` and `RadialBarChart`. Existing chart data may need `adaptChartData` when moving to the shared Cartesian API.
- `ForgeProvider` supports theme preset parsing and serialization. Check custom colors and radius overrides in both light and dark themes. The default brand accent is `#8b5cf6`.
- Dialogs, sheets, alert dialogs and command dialogs support `open`, `defaultOpen` and `onOpenChange`. Form controls expose typed `onValueChange` or `onCheckedChange` where applicable.
- `Z_INDEX` exposes the current semantic keys. Replace references to old aliases with a current key from the installed API reference.
- Run `npx wss3-forge api <Component>` to inspect installed component props before migrating wrappers or generated code.

## Final search

Search the application for `AppSidebar`, `Dropdown`, `CommandBar`, `Modal`, `ConfirmDialog`, `SimpleTable`, `DateRangePicker`, `RangeSlider`, `ProgressBar`, `Banner`, `IconButton`, `ImageCard`, `StatCard`, `SegmentedControl`, `ToastProvider` and `useToast`. Some names can occur in unrelated application code; check only imports and calls that came from Forge. Run `npx wss3-forge doctor`, your type check, tests and production build before releasing the application.
