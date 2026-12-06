# Components

Components and related public types from the default `wss3-forge` entry. Props listed here are verified against the TypeScript source. Sizes, variants, and defaults match the current code. See [primitive-backends.md](primitive-backends.md) for the optional entries.

Use `'wss3-forge'` for the default components. Optional primitive adapters use their documented public entry paths. Icons come from `'@fluentui/react-icons'`.

## Form, direction and application controls

- `Field` associates the label, description and error with one labelable control. Pass `label`, `description`, `error`, `required` or `disabled` as appropriate. The labeled field forwards `id`, `required`, `disabled`, `aria-invalid` and `aria-describedby` to its control, including through its render function. Use `controlId` to choose the control ID. In composed fields, connect `FieldLabel.htmlFor` to the control ID and include visible description and error IDs in `aria-describedby`. Set `disabled` on a control or on its enclosing `FieldSet` to disable a whole group. Use `orientation="responsive"` inside `FieldGroup` to change layout with the available container width.
- `NativeSelect` renders a native select. Use `option` and `optgroup` children, a visible label and `name` for form submission. It accepts `value` and `defaultValue`, `onValueChange` for one value, and `multiple` with `onValuesChange` for several values. `visibleRows` sets the native row count. The ref reaches the select element.
- `Direction` sets native `dir="ltr"` or `dir="rtl"` on a subtree. `useDirection` reads the nearest Forge direction, with `ltr` as the default. Set the language separately with `lang`. For a whole application, match `DirectionProvider direction` to the `dir` on `html`. The provider shares React context without adding a DOM element.
- Use `Toggle` for one action with a persistent on/off state, such as bookmarking a document or applying italic formatting. Keep the label stable, including the accessible name of an icon-only toggle. Space and Enter change its `aria-pressed` state. Use the default appearance for a toolbar. Use `variant="outline"` for a standalone toggle with a visible border and the same neutral fill as a secondary button. Its selected state uses a stronger fill.
- On the root, Base UI and Radix entries, use `defaultPressed` for an initial value or `pressed` with `onPressedChange` for controlled state. The React Aria entry uses `defaultSelected`, `isSelected`, `onChange` and `isDisabled`.
- Compose a named `ToggleGroup` from `ToggleGroupItem` children for related choices. Use single selection for one view and multiple selection for independent formatting options. Give icon-only items an accessible name. The root and Radix use `type="single"` with a string or `type="multiple"` with an array. Base UI uses arrays in both modes and accepts `multiple`. React Aria uses `selectionMode`, item `id`, `selectedKeys` and `onSelectionChange`. The Forge root also accepts `items` with `selectionMode` and an array of selected IDs.
- For composed toggle groups, use `spacing={0}` to join adjacent items or `spacing={2}` for the default 8 px gap. Set `orientation="vertical"` for a column. Set size and variant on the group to style its items together.
- `Menubar` renders named application menus from stable IDs. Use actions, checkbox items, radio items, submenus or separators. Keep checkbox and radio state in the parent and let the bar manage focus and menu visibility. For a composable application menu, import Menubar, MenubarMenu, MenubarTrigger, MenubarContent and the item parts from wss3-forge/base-ui or wss3-forge/radix. The React Aria entry uses Forge’s data-driven implementation. Register keyboard shortcuts separately from their visible hints.
  In a data-driven menu, users can type the beginning of a command name or repeat a letter to cycle through matching commands. Hover opens submenus, the forward arrow enters them, and Escape returns focus to their trigger. Forward and back follow the reading direction.
- `ResizablePanelGroup` arranges alternating `ResizablePanel` and `ResizableHandle` children. Use percentages, panel `minSize` and `maxSize`, and an accessible name on each handle. Preserve the layout with `sizes` and `onSizesChange`.

## Conversation and workflow components

- Compose a row with `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription` and `ItemActions`. Actions wrap when needed to keep the title readable. Add `ItemHeader` or `ItemFooter` for full-width content. The compact `title`, `description`, `media` and `actions` props use the same parts. Use `as="li"` inside a native list or `role="listitem"` on entries inside `ItemGroup`. Place `ItemSeparator` between entries. Keep independent actions outside a whole-row link.
- `Attachment` presents a file’s status. Supply `name`, optional `href`, `status`, `progress` and callbacks for removal or retry. Your state owns the upload. For a custom preview, compose the media, content, title, description, trigger and actions slots. Set `orientation="vertical"` for a thumbnail and `variant="image"` on its media. `AttachmentGroup` arranges files in a horizontally scrollable row. Name each icon action and the separate full-card trigger. Optional imports under `/base-ui`, `/radix` and `/react-aria` preserve the respective trigger composition and button event APIs.
- `Marker` places status text, bordered rows or labeled separators between entries. Use `role="status"` for live updates and `MarkerIcon` for decorative cues.
- `MessageScroller` accepts chronologically ordered `items` with stable IDs. It follows new content near the end, preserves reading position when history is prepended and scrolls to a changed `anchorId`.
- Reading position also survives changes such as an image loading above the visible rows. Selecting transcript text pauses live following. A jump to the end resumes it when `autoScroll` is enabled. Jump controls return focus to the viewport, and smooth scroll commands honor the Forge motion preference.
- For custom transcripts use `MessageScrollerProvider` → `MessageScroller` → `MessageScrollerViewport` → `MessageScrollerContent` → `MessageScrollerItem`. Give the frame a height and rows stable `messageId` values. Mark turn boundaries with `scrollAnchor`. Set `autoScroll` for live group chat and `defaultScrollPosition="last-anchor"` to reopen at the latest question. Use `MessageScrollerButton` or `useMessageScroller` to navigate. Subscribe to `useMessageScrollerScrollable` for edge controls and `useMessageScrollerVisibility` for visible IDs only when needed. The root and all three engine entry points share this API.
- `NavigationMenu` accepts links and groups of links. Set `current` on the active route. For framework routing, provide `renderLink` and invoke its close callback when the link activates. Compose NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent and NavigationMenuLink from the Base UI or Radix entry for custom panels. Base UI supports render and align. Radix supports asChild and viewport. The React Aria entry exposes the native items API. Use Navbar for a complete application header.
- `Progress` describes completion with a visible ProgressLabel or aria-label. The native and Base UI contracts use value, min and max, with null for unknown duration. Radix uses value and max, with an external label when visible. React Aria uses minValue, maxValue and isIndeterminate. For a custom track use showTrack={false} on the native, Base UI or React Aria entry. Use ProgressRing for a single completion percentage in a circle.
- Compose plain tables with `Table`, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell and TableCaption. The native data/columns API supports controlled queries and expandable rows through getSubRows. Base UI and Radix use the semantic table parts; React Aria uses a grid collection with direct header columns, isRowHeader and stable row IDs.
- Compose `Tabs` with TabsList, TabsTrigger and TabsContent. The default list uses a neutral filled selection. With `variant="line"`, the horizontal baseline spans its container and each tab fits its contents. Set `stretchLine={false}` on TabsList to end the baseline at the last tab. Match items by value in native, Radix and Base UI, or by id in React Aria. Base UI defaults to manual selection and allows focus on a disabled tab. Use Pills for filters and Tabs to switch panels.
- `RadioGroup` accepts options or children. Pair each RadioGroupItem with a visible label and use name for form submission. Base UI supports typed values and readOnly, Radix offers orientation, dir and loop, and React Aria places visible text inside RadioGroupItem and uses onChange and isDisabled.
- `ResizablePanelGroup` in the root package uses percentage arrays with sizes/onSizesChange. All three backend entries use react-resizable-panels v4. Supply percentage strings such as 25% for relative sizes or numbers for pixels. Set stable panel IDs for persistent layouts, label every separator and use withHandle when a visible grip is needed.
- Compose native forms with `QuestionnaireItem`, `QuestionnaireTitle`, `QuestionnaireChoice`, `QuestionnaireInput`, `QuestionnaireActions` and the navigation buttons. Pass stable `items` for server rendering, `item` and `onItemChange` for controlled navigation, and `onStatusChange` for explicit skipping. Use `FormData.getAll` for multiple answers. These parts share the same engine on all three primitive entries.
- The data-driven `Questionnaire` collects single, multiple and text answers under stable question IDs. Set `required={false}` for a skippable step. A rejected `onComplete` keeps the answers available for retry.
- Compose `TraceLine` with `TraceIcon`, `TraceTitle` and optional `TraceDescription` for observable events. Use `running`, `pending` or `error`, plus visible status wording. Place a line inside a real link, dialog trigger or `TraceCollapsibleTrigger` only when it has an action. Group nested details in `TraceCollapsibleContent`. Its Base UI `className` callback receives the panel state and styles the inner content, including when `render` changes the panel element. Base UI, Radix and the native entry use `defaultOpen` or `open` with `onOpenChange`; React Aria uses `defaultExpanded` or `isExpanded` with `onExpandedChange`. Use Radix content with `asChild` to make a named section the actual disclosure panel. Keep user-selected disclosure state stable as events stream.
- `Trace` displays ordered execution `entries`. Supply stable IDs, short titles, statuses and optional details. Entries with details render keyboard-operable disclosures.

## Button

<a id="buttons-decision"></a>
**Pick:**
- `AreaChart`: magnitude over ordered categories, with one filled area per series.
- `ComposedChart`: compare bars with a target or trend line, or switch bars between grouped, stacked and percent layouts.
- `ScatterChart`: compare pairs of measurements on two numeric axes.
- `PieChart` with `variant="pie"` or `variant="donut"`: distribution of one positive total, with original values and shares.
- `RadarChart`: compare profiles across comparable dimensions on the same scale.
- `RadialBarChart`: compare independent measures as concentric arcs on a common domain.
- `CartesianChart`: bars, lines, and areas sharing a category axis, with thresholds, keyboard and touch inspection, and an optional data table.
- `Button`: when the action sits in flow with text or other controls (forms, toolbars, hero CTA).
- `Button size="icon"`: for familiar actions in tight spaces (close, more, edit). Give it an accessible name and wrap it in `Tooltip` for a visible hint.
- `FloatButton`: when the action floats over scrolling content (compose, scroll-to-top, primary mobile action).
- `Button variant="link"`: when the action belongs inline with body copy and should align to the text edge.
- Avoid: a styled `<button>` or `<a>` with custom CSS.

### `Button`
Choose the variant by what the action does in the current task.

| Variant | Use |
| --- | --- |
| `primary` (`default`) | The main next step, such as Publish or Save changes. Use at most one per task. |
| `secondary` | Other visible actions, such as Save draft, Preview, Back or Cancel. A group of peer actions can use all secondary buttons. |
| `danger` (`destructive`) | The destructive confirmation, such as Delete project. It takes the main action’s place. |
| `ghost` | A quiet contextual tool whose location establishes its purpose, such as a row’s overflow menu. Give an icon-only trigger an accessible name. |
| `outline` | A control on a transparent surface that specifically needs a visible boundary. Use secondary for ordinary supporting actions. |
| `link` | A text-level action inside a sentence or a navigation link. Supply `href` when it opens a destination. |

| Prop | Type | Default |
|---|---|---|
| `variant` | `'primary' \| 'default' \| 'secondary' \| 'destructive' \| 'ghost' \| 'danger' \| 'outline' \| 'link'` | `'primary'` |
| `tone` | `'default' \| 'danger'` | Uses the danger tone for `danger` and `destructive` |
| `size` | `'default' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| 'icon' \| 'icon-xs' \| 'icon-sm' \| 'icon-lg' \| 'icon-xl'` | `'md'` |
| `icon` | `ReactNode` | |
| `rightIcon` | `ReactNode` | |
| `loading` | `boolean` | `false` |
| `loadingPosition` | `'start' \| 'end'` | `'start'` |
| `fullWidth` | `boolean` | `false` |
| `compact` | `boolean` | `false` |
| `gradient` | `boolean` | `false` |
| `disabled` | `boolean` | |
| `children` | `ReactNode` | required |

Use `variant="link"` for an inline action. It aligns with surrounding text. `gradient` applies to `primary`, `outline`, and `ghost` with the default tone.

Use `icon` before the label and `rightIcon` after it. While loading, the spinner replaces the icon on the selected side. Both positions follow the text direction. On an icon-only button the spinner stays centered.

Set `href` for navigation. The ref points to the resulting button or anchor. Give square icon-only controls an accessible name. Use `type="button"` for actions inside a form and `type="submit"` for form submission. Native button attributes, such as `aria-pressed`, are supported.

### `ButtonGroup`, `ButtonGroupText`, `ButtonGroupSeparator`

Place related commands in a named group. The default orientation is horizontal, with `orientation="vertical"` for a stack. Nested groups separate distinct sets of actions. Set `size` and `variant` to Button prop values to override the child buttons. Use a text part for a field label and a separator for a visible dividing line. The Base UI text part accepts render elements and callbacks, Radix accepts `asChild`, and React Aria and the root entry accept render callbacks.

### `FloatButton`, `FloatButtonGroup`, `BackToTop`
Use a floating button for a frequently used action that needs to remain in reach as content scrolls. Give icon-only buttons a meaningful accessible name.

`FloatButton`: `icon`, `onClick`, `tooltip`, `position` (`'bottom-right' \| 'bottom-left' \| 'bottom-center' \| 'top-right' \| 'top-left'`, default `'bottom-right'`), `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`), `variant` (`'primary' \| 'secondary' \| 'gradient'`, default `'primary'`), `badge` (number or string), `inline` (renders in-flow rather than fixed).

`label` adds visible action text beside the icon. Buttons and groups default to `inline={true}`. Set `inline={false}` to anchor them to the viewport.

`FloatButtonGroup`: `icon`, `closeIcon`, `actions: { icon, label, onClick }[]`, `position`, `variant`, `trigger` (`'click' \| 'hover'`), `inline`. Actions show their labels by default. Choose `actionDisplay="icon"` for familiar symbols, with the action label serving as the tooltip and accessible name. Set `showTooltips` explicitly to show or suppress tooltips for either display. `tooltipPosition` selects the preferred side (`top`, `bottom`, `left`, or `right`), with viewport collision handling. Icon-only actions match the 56 px trigger diameter and icon scale. Labeled actions use compact pills. The default `direction="up"` opens a column. Use `left` or `right` for a horizontal row and `orbit` to spread actions around the trigger. Labeled orbits place each pill close to the trigger according to its width and the space occupied by adjacent actions. Placement adapts to viewport and container edges. Each action slides briefly toward its final position on opening. Use `motion="none"` for immediate display. The default `slide` respects reduced motion. Tab accesses the actions, Escape returns focus to the trigger, and either trigger mode supports keyboard and touch activation.

`BackToTop` observes window scrolling by default. Pass `target={() => scrollRef.current}` to observe and scroll a particular container. The button appears above `threshold` (pixels, default `400`). `smooth` defaults to true and respects reduced motion. The `position` prop controls its viewport corner independently of its scroll target.

### `CopyButton`, `CopyField`
Place `CopyButton` beside the exact `text` it copies. Supply a descriptive `label` for icon-only buttons. Use `variant="icon"` for a compact control, `"minimal"` for an inline identifier, and `"button"` with `buttonVariant="secondary"` for a labelled supporting action. All three support `size="sm" | "md" | "lg"`.

Set `successLabel` and `errorLabel` for clipboard feedback and `timeout` for its duration (default 2000 ms). Use `onCopy` after a successful write and `onCopyError` to handle rejection. Use `disabled` to make the action unavailable.

Use `CopyField` for a read-only, manually selectable value with a label. Set `value`, `label`, `copyLabel` and optionally `size="sm" | "md"`. The field supports the same clipboard feedback labels, callbacks and timeout.

The Base UI, Radix and React Aria AccordionTrigger includes a heading. Use AccordionHeader to set the level explicitly. AttachmentAction accepts button variants and sizes in every engine, including slotted Radix links.

Use the Recharts entry for ChartTooltip and ChartLegend controller options. Styling and formatter props on ChartTooltipContent and ChartLegendContent affect their rendered labels, series and containers. CodeBlock parts and drawer headers, footers and swipe handles forward their element refs. Base UI 1.9 context menus associate a nested trigger with the root.

Base UI Input and InputGroupInput accept native defaultChecked for an uncontrolled checkbox. A native form reset restores that checked state. Use InputGroupAddon alignment and the size prop on InputGroupButton for field actions. A React Aria Item renders a passive row when href is omitted and a Link when href is provided.

For React Aria, choose locale for localized strings and widget behavior. Forge’s DirectionProvider can override reading direction independently of that exact locale. Forge useLocale and both Forge useDirection hooks share the override. Widgets using React Aria’s own useLocale derive direction from locale. Set dir on the region for browser layout.

The component guide’s Primitive library control switches its featured live example and copyable source together. Use the import shown for the selected engine. Combobox uses wss3-forge/radix/combobox for the Radix registry recipe, Drawer uses wss3-forge/react-aria/drawer for the React Aria registry recipe, and all chart stacks use wss3-forge/recharts. For Toast, Base UI uses its toast manager while Radix and React Aria use wss3-forge/sonner. Typography uses shared semantic HTML across all stacks. The React Aria Table is a keyboard-navigable grid and needs a row header column.

## Class helpers

Use `badgeVariants`, `buttonVariants`, `buttonGroupVariants`, `markerVariants` or `toggleVariants` to return ready-to-use Forge classes for your own semantic element. The root, Base UI, Radix and React Aria entries share the same contracts. The helpers accept additional classes through `className` or `class`. Supply an accessible name, native element and interactive state yourself when composing from classes.

## Typography

Wrap rendered article or Markdown HTML in `Typography`. Choose the docs, reading or compact preset and set the measure on its container. Size, leading, flow and three font families are customizable. Use `TypographyScroll` with an accessible label around wide tables and `data-not-typeset` on embedded widgets. The root and all three engine entries share the same semantic HTML and stylesheet as the Typeset editor.

### `Heading`
Semantic heading.

| Prop | Type | Default |
|---|---|---|
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` |
| `as` | element override | `h{level}` |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl' \| '3xl' \| '4xl'` | derived from level |
| `weight` | `'normal' \| 'medium' \| 'semibold' \| 'bold'` | `'semibold'` |
| `color` | `'primary' \| 'secondary' \| 'muted' \| 'brand' \| 'success' \| 'warning' \| 'error' \| string` | `'primary'` |
| `align` | `'left' \| 'center' \| 'right' \| 'start' \| 'end'` | inherited |
| `wrap` | `'wrap' \| 'nowrap' \| 'pretty' \| 'balance'` | inherited |
| `truncate` | `boolean \| number` | `false` |

Default size per level: `1=3xl, 2=2xl, 3=xl, 4=lg, 5=md, 6=sm`.

Choose `level` for the document outline. Set `size` to change the visual scale independently. An explicit `as` changes the rendered element; a paragraph or span has its native semantics. The `size`, `weight`, `align` and `wrap` props accept mobile-first Forge breakpoint objects. Logical `start` and `end` follow text direction. Set `truncate` for one line or pass a positive integer to clamp the title within a constrained width. Keep the full title as its text content. Native attributes and refs reach the rendered element.

### `Text`
Use for a paragraph or a short piece of interface copy. Use `Heading` for section titles and `Label` to associate a caption with a form control.

| Prop | Type | Default |
|---|---|---|
| `as` | `'p' \| 'span' \| 'div' \| 'label'` | `'p'` |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` |
| `weight` | `'normal' \| 'medium' \| 'semibold' \| 'bold'` | `'normal'` |
| `color` | same as `Heading` | `'primary'` |
| `align` | `'left' \| 'center' \| 'right' \| 'justify'` | |
| `truncate` | `boolean \| number` (lines) | |
| `italic`, `underline`, `strikethrough`, `uppercase` | `boolean` | |

Use `as="span"` inside another paragraph. Constrain the available width before truncating. Set `truncate` for an ellipsis on one line or pass a positive integer for a line limit. The underlying text remains complete.

### `Label`
Form label. Props: `required`, `error`.

### `Link`
Use `href` for an anchor or omit it for an inline button. A ref points to the rendered element. Use `type="button"` for inline actions inside a form. The disabled state prevents activation. `external` opens an anchor in a new tab.

### `Kbd`
Use `Kbd` for one keyboard key, `KbdGroup` for a combination, and `Shortcut` for a combination with automatic plus signs. Set `size="sm"` for a compact key or `variant="outline"` for a transparent key with a border.

### `Shortcut`
Pass an ordered array of key names in `keys`. Implement the shortcut on the control or screen that owns the action.

## Layout

<a id="layout-decision"></a>
**Pick:**
- `VStack` / `HStack`: vertical or horizontal stack with a single direction. The default for any column or row.
- `Stack`: when the direction must flip responsively (column on mobile, row on desktop).
- `Grid`: when items live on a 2-D grid with responsive column counts.
- `Flex`: when you need flex behavior `Stack`/`Grid` cannot express (reverse, wrap-and-grow combos).
- `Box`: when you need a styled wrapper with spacing/radius/shadow shortcuts but no layout role.
- `Center`: when the only job is to center one child both axes.
- Avoid: a flex `<div>` with inline style or a custom CSS class.

### `Container`
Max-width wrapper.

Props: `maxWidth` (Breakpoint, `'full'`, or number, default `'xl'`), `padding` (ResponsiveValue, default `'1rem'`), `py` (ResponsiveValue), `center` (default `true`).

### `Grid`
Use `Grid` for two-dimensional layouts. Both `columns` and `rows` accept a count (such as `3` or `"3"`) or a CSS track template. Columns default to one equal track, rows size to their contents. Set `areas` with a quoted name sequence per row and place a child with `style={{ gridArea: 'main' }}`. Use `flow` to change automatic placement. Keep source order consistent with reading and keyboard order when using dense placement.

`gap` defaults to the theme’s `md` spacing. `rowGap` and `columnGap` override each axis independently. Prefer semantic spacing tokens or explicit CSS lengths. Existing numeric Grid steps are 0, 1, 2, 4, 6, 8 and 12; other numbers are CSS pixels. Use `align` and `justifyItems` to position items within their cells, and `alignContent` and `justify` to distribute tracks inside the grid. The layout props, including `display`, accept mobile-first `xs`, `sm`, `md`, `lg`, `xl` and `2xl` breakpoint objects. The default `div` can render as a `span`, `section`, `ul` or `ol` through `as`. Native HTML attributes and refs reach this element.

### `VStack` / `HStack` / `Stack`
Stacked layout. `VStack` is vertical, `HStack` is horizontal, `Stack` is responsive (direction prop).

Fixed-axis stack props include `gap` (SpacingValue, default `'md'`), `align` (`'start' \| 'center' \| 'end' \| 'stretch' \| 'baseline'`; `HStack` defaults to `'center'`), `justify` (`'start' \| 'center' \| 'end' \| 'between' \| 'around' \| 'evenly'`), `wrap`, `inline`, `fullWidth`, `fullHeight`.

For both fixed directions, numeric gaps are CSS pixels. Named gaps follow the theme spacing tokens. Set `rowGap` for space between wrapped lines and `columnGap` for horizontal spacing. These two props and `gap`, `align`, `justify`, and `wrap` accept mobile-first breakpoint objects. Use `as="nav"` with an accessible label for navigation or `as="ul"` with list items for a collection. HTML attributes, event handlers, and the ref reach the rendered element. Reading order follows `dir`. A vertical stack stretches children across its width by default. Use `align="start"` to keep them at intrinsic width.

Use `Stack` when the direction changes across breakpoints. It accepts responsive `direction`, `gap`, `align` and `justify`, plus boolean `wrap` and `style`. Its gap accepts CSS lengths such as `var(--spacing-md)` or pixel numbers. Its default direction is `column`.

### `Box`
General-purpose element with design-system shortcuts.

Props: `p`, `px`, `py`, `pt`, `pr`, `pb`, `pl`, `m`, `mx`, `my`, `mt`, `mr`, `mb`, `ml` (SpacingValue each), `w`, `h`, `minW`, `maxW`, `minH`, `maxH`, `display`, `bg`, `rounded` (`'none' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl' \| 'full'`), `border`, `shadow` (`'none' \| 'sm' \| 'md' \| 'lg' \| 'xl'`), `as`, `onClick`.

### `Flex`
Flexbox primitive.

Props: `direction` (`'row' \| 'column' \| 'row-reverse' \| 'column-reverse'`, default `'row'`), `wrap`, `align`, `justify`, `gap`, `inline`, plus `Box` props.

### `Center`
Centers its child. Props: `inline`, plus `Flex` props.

### `Spacer`
Fills flex space. Props: `size` (SpacingValue), `axis` (`'horizontal' \| 'vertical' \| 'both'`, default `'both'`), `flex` (boolean or number).

### `AspectRatio`
Reserves space using width divided by height. Pass `ratio={16 / 9}` for landscape, `ratio={3 / 4}` for portrait, or omit it for a square. `maxW` caps the width. The root forwards native div attributes and a DOM ref. Size the media to fill the frame and choose `objectFit: 'cover'` or `'contain'` for its crop.

### `PageSection`

Set `aria-labelledby` to the visible heading's ID when the section should be a named landmark. Native HTML attributes, event handlers and refs are forwarded to the element chosen with `as`.
Landing-page section wrapper. Owns the responsive vertical padding (`clamp()` so it scales with viewport), the inner `Container` max-width, and an optional accent background. Replaces the `<section><Container><VStack>` boilerplate every marketing page re-implements.

Props: `size` (`'sm' | 'md' | 'lg' | 'xl'`, default `'md'`, controls vertical padding), `container` (Container max-width, default `'xl'`), `tone` (`'transparent' | 'subtle' | 'tertiary'`, default `'transparent'`), `fullBleed` (skip the inner Container, default `false`), `as` (`'section' | 'header' | 'footer' | 'div'`, default `'section'`), `id` (anchor target).

```tsx
<PageSection id="features" size="lg" tone="subtle">
  <Heading level={2}>Features</Heading>
  <Grid columns={3}>{/* features */}</Grid>
</PageSection>

<PageSection size="xl" fullBleed>
  <Marquee fadeEdges>{logos}</Marquee>
</PageSection>
```

Use `Card` for a titled content block and `PageSection` for the spacing around a marketing section.

### `Show` / `Hide`
Responsive visibility. Props: `above` (Breakpoint), `below` (Breakpoint), `at` (Breakpoint or Breakpoint[]).

### `Divider`, `VerticalDivider`, `SectionDivider`, `Separator`

Use Divider for new rules. The root Separator alias accepts the same props and preserves its decorative, zero-spacing defaults.
Use `Separator` for a plain one-pixel rule. Its main and Radix entries default to decorative. Set `decorative={false}` for a semantic separator. Base UI and React Aria expose their native semantic separators.

Use `Divider` when you need a label, spacing or a line style. Both orientations support `variant="solid" | "dashed" | "dotted"` and `color`. Set `label` on a horizontal divider. Its `labelPosition` defaults to `center`; `start` and `end` follow the reading direction.

`Divider` and its vertical shorthand `VerticalDivider` expose a semantic separator by default. A horizontal divider uses its visible label as the accessible name. Use `decorative` for a purely visual rule between already-labeled items. Vertical lines stretch to the height of their flex row. The `spacing` options are `none`, `sm`, `md` and `lg`. A Stack supplies the gap automatically; standalone dividers default to `md`.

Use `SectionDivider` with an optional `label` and Fluent `icon` for a section break. It also supports `decorative`.

### `ScrollArea`
Give the region a bound on the scrolling axis and an accessible name. The root and React Aria entries use native scrollbars. The Base UI and Radix entries support draggable `ScrollBar` children with `orientation="horizontal"` and a separate focusable viewport configured with `viewportProps`.

Props: `height`, `maxHeight`, `orientation` (`'vertical' \| 'horizontal' \| 'both'`, default `'vertical'`), `autoHide` (default `true`), `scrollbarSize` (default `6`), `onScrollEnd`.

## Cards

<a id="cards-decision"></a>
**Pick:**
- `Card`: generic surface for content blocks. The default.
- [`KpiCard`](#kpicard): dashboard metric with an optional icon, percentage change, comparison and chart.
- `PricingCard`: pricing tier card. Never roll your own.
- `Empty`: compose `EmptyHeader`, `EmptyTitle`, `EmptyDescription` and optional `EmptyContent` inside a `Card` to fill an empty list or zero-data slot.
- Avoid: a styled `<div>` with manual padding, radius, and shadow.

### `Card`

The root and the six parts `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent` and `CardFooter` accept native div attributes and refs. `size="sm"` reduces the section gap and inset. `--card-spacing` sets both to a custom CSS length. Use secondary controls for additional actions and keep the fill distinct from the parent surface. The same parts are available from all three primitive entry points.
Place a direct image before the header for a full-width cover. Keep the title and description in the header and put a short trailing control in `CardAction`; it follows the reading direction. For a card that contains a form or several independent controls, attach actions to those controls. Give the whole card an `onClick` when it represents a single action.

| Prop | Type | Default |
|---|---|---|
| `title` | `string` | |
| `subtitle` | `string` | |
| `action` | `{ label, onClick }` | |
| `size` | `'default' \| 'sm'` | `'default'` |
| `padding` | `'none' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl' \| '3xl' \| '4xl'` | Automatic inset of at least `1.5rem` for standard cards or `1rem` for small cards |
| `variant` | `'default' \| 'raised' \| 'subtle' \| 'outlined'` | `'default'` |
| `onClick` | `() => void` | |
| `hoverable` | `boolean` | |

Use `<Card>` for standard forms and content or `<Card size="sm">` for compact summaries. Nested cards adapt their fill to the parent automatically. Check that the fill differs from its immediate backdrop when supplying a custom background. The appearance variants listed above remain available for compatibility with existing layouts.

### `Empty`
Use `EmptyHeader` for a title and optional description, `EmptyMedia` for meaningful imagery, and `EmptyContent` for a relevant next action or search field. Set `EmptyTitle.level` to fit the surrounding heading hierarchy.

### `Progress`
Use the root `Progress` with `value`, and give it a name with `ProgressLabel` or `aria-label`. Defaults are `min={0}` and `max={100}`. Use `value={null}` when the remaining duration is unknown, or `showTrack={false}` with `ProgressTrack` and `ProgressIndicator` for custom composition.

### `ProgressRing`

Circular completion indicator. Pass a value from 0 to 100 and a descriptive label. Use size and thickness for a compact ring, showLabel to toggle the center text, and animated to control motion.

`ProgressRing`: `value: number` (0-100, required), `size?` (default `90`), `thickness?` (default `10`), `color?` (default brand), `showLabel?` (default `true`), `animated?` (default `true`), `label?: string`.

### `PricingCard`
Pricing tier card built on Card + VStack + Heading + Text + Badge + Button + Checkmark icon, so radius / padding / shadow / hover all flow from tokens. Use this for any "Starter / Pro / Scale" pricing strip. Never roll a custom one.

Props: `tier` (required, e.g. `'Pro'`), `price` (required, pre-formatted: `'$24'` or `'Free'`), `period` (e.g. `'/ user / month'`), `tagline`, `features` (`string[]` or `Array<{ text: ReactNode; muted?: boolean }>`), `cta` (`{ label, onClick?, href?, variant?, disabled? }`), `featured` (adds the header badge and defaults the action to primary), `featuredLabel` (default `'Most popular'`), `hoverable` (default `true`).

```tsx
<PricingCard
  tier="Team"
  price="$24"
  period="/ user / month"
  tagline="For product, ops and revenue teams."
  features={['5M events / month', 'Unlimited dashboards', 'AI digest']}
  cta={{ label: 'Start trial', onClick: startTrial }}
  featured
/>
```

Use a `Pills` toggle above a strip of `PricingCard`s for a monthly/yearly switch. Keep the cards stable, update both `price` and `period`.

### `Counter`
Animated number counter. Wraps `useCountUp` so it runs once on mount, respects `prefers-reduced-motion`, and ships with sensible cubic ease-out.

Component props: `value` (required), `duration?: number` (ms, default `800`), `from?: number` (default `0`), `format?: (n: number) => string` (default rounds + locale-formats), `prefix?`, `suffix?`.

```tsx
<Counter value={1247832} duration={900} format={n => fmtUSD(n, 0)} />
<Counter value={87} suffix="%" />
```

Hook variant: `useCountUp(value, duration?, from?)` returns the live tweened number. Use it when you need to drive multiple nodes off the same ticker, or wrap a custom typography element.

```tsx
const animated = useCountUp(stat.value, 900)
<Heading>{fmtUSD(animated)}</Heading>
```

Counter does NOT re-animate on subsequent value changes (avoids flicker when the value updates every keystroke during filtering). Key the consuming component on `value` if you do want a fresh animation each time.

## Forms

<a id="forms-decision"></a>
**Pick (text):**
- `Input`: single-line free text (name, email, URL).
- `Textarea`: multi-line free text (message, description). Pass `autoResize` for chat-style fields.
- `SearchInput`: search-shaped input with leading icon and clearable affordance.

**Pick (choice from a list):**
- `Select`: short fixed list, single value (country, role). Compose `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectLabel` and `SelectItem`, with an optional `SelectSeparator`. Give the trigger a name, set a placeholder on its value, and put options in logical groups. The main compound API uses `value`, `onValueChange` and `position="item-aligned" | "popper"`. Keep using the data-driven `options` API for existing controlled, searchable or clearable forms. Base UI accepts `items` on the root and `alignItemWithTrigger` on its content. React Aria uses item `id`, root `placeholder`, and `SelectInput` with `SelectPopover` and `SelectList` for searchable collections.
For an editable combobox, use the parts from `wss3-forge/base-ui`: `Combobox`, `ComboboxInput`, `ComboboxContent`, `ComboboxEmpty`, `ComboboxList`, and `ComboboxItem`. Use `ComboboxChips` with `useComboboxAnchor` and `multiple` for several values. The Radix registry uses the same Base UI engine through `wss3-forge/radix/combobox`. React Aria uses `wss3-forge/react-aria` and collection IDs. Check the selected implementation in the API reference for its exact props.

- `Combobox`: long list with type-to-filter, single value (city, asset).
- `MultiCombobox`: same, multiple values (tags, recipients).
- `Cascader`: hierarchical list (region then city, category then sub-category).
- Use compound `Select` with `SelectItem` for options with custom icon or color content.

<a id="selection-decision"></a>
**Pick (boolean or small set):**
- `Checkbox`: multi-select within a list, or single boolean inside a form group.
- `Switch`: setting with immediate or deferred submission, such as notification preferences.
- `Radio`: pick exactly one from a small set (2 to 5 options) where all options should stay visible.
- `Pills`: select one filter or combine several with multiple.
- `Pills mode="track"`: choose one active mode on a shared track. Arrow keys select immediately. Use the default mode for independently selectable filters.
- `Tabs`: switch between *views* of the page, not values in a form.
- Avoid: a styled `<input type="checkbox">` or `<select>` with custom CSS.

For field APIs that expose `onValueChange` or `onCheckedChange`, pass one callback. `NumberInput` uses `onValueChange` for numeric updates. Refs for `Input`, `Textarea`, `SearchInput`, `PasswordInput`, `Checkbox`, `Radio`, `Switch`, `Slider`, `NumberInput`, `TagInput` and `PhoneInput` reach the editable native control. A two-handle `Slider` forwards its minimum thumb. `Select` and `Combobox` forward their button trigger, and `MultiCombobox` forwards the search input.

### `Input`
Text input with an optional label, hint, character count and validation feedback. Root `InputControl` renders a bare native input and forwards its ref. The Base UI, Radix and React Aria entry points export `Input` with their own field and event contracts. Use the generated engine reference for the selected import.

Use `value` with `onValueChange` for controlled inputs or `defaultValue` for browser-managed values. A named field participates in native submission and an uncontrolled field restores its default on form reset. The input references its hint or error and its visible character count. Supply `aria-describedby` to include additional descriptions. Use `type="file"` for a native file picker and read its files through the input ref or `FormData`. Use `InputGroup` for interactive addons; the compact input’s `icon` and `rightIcon` are decorative.

| Prop | Type | Default |
|---|---|---|
| `label` | `string` | |
| `error` | `string` | |
| `hint` | `string` | |
| `icon` | `ReactNode` (leading) | |
| `rightIcon` | `ReactNode` | |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` |
| `clearable` | `boolean` | |
| `showCount` | `boolean` | |
| `onValueChange` | `(value: string) => void` | |
| `className` | `string` | |
| `style` | `CSSProperties` | |

### `Textarea`

Use `TextareaControl` for the native element, including DOM change events, form ownership, refs and an external label. Set `aria-describedby` to the field description and `aria-invalid` for validation feedback. Base UI and Radix export this native control as `Textarea`. The React Aria entry exports its TextArea primitive, which shares the enclosing TextField's value and validation state. The root `Textarea` provides built-in label, hint, error, automatic height and character counting.
All entries use the Forge field surface and dimensions. Set `rows` to choose the initial height. Bare controls without `rows` grow with their content in browsers that support CSS field sizing. On the root field, `autoResize` fits the content as the text or available width changes. Pair `showCount` with `maxLength` to include the current count in the field description.

Props: `label`, `error`, `hint`, `size` (xs..xl, default `'md'`), `autoResize`, `showCount`, `onValueChange: (value: string) => void`, plus native textarea attributes.

Labels, descriptions, submission and reset follow the same conventions as `Input`.

### `Select`
Select with optional search and clear. Use `name` to submit the selected value, `form` to associate a separate form, and `required` for browser validation. Arrow keys, Home and End navigate options, Enter selects, and Escape closes the list.

Set `size="sm"` for a compact trigger. Use `variant="ghost"` when the surrounding control already establishes its purpose, as in a calendar caption. These props can be used independently on `SelectTrigger`, or directly on the data-driven `Select`.

| Prop | Type | Default |
|---|---|---|
| `options` | `(string \| { value, label })[]` | required |
| `variant` | `'default' \| 'ghost'` | `'default'` |
| `value` | `string` | |
| `defaultValue` | `string` | |
| `id`, `name`, `form` | `string` | |
| `onValueChange` | `(value: string) => void` | |
| `label` | `string` | |
| `placeholder` | `string` | |
| `error` | `string` | |
| `hint` | `string` | |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` |
| `searchable` | `boolean` | |
| `clearable` | `boolean` | |
| `disabled`, `required` | `boolean` | |
| `className` | `string` | |
| `style` | `CSSProperties` | |

### `SearchInput`
Search field with icon.

Props: `value`, `defaultValue`, `onValueChange: (value: string) => void`, `placeholder` (default `'Search...'`), `size` (`'sm' \| 'md'`) and native input attributes such as `name`, `form` and `aria-label`.

### `Checkbox`

Use `variant="card"` for a selectable labeled option with a description. `readOnly` retains focus and form participation. `disabled` omits the value from submission. Forge forwards native input attributes and the input ref. Base UI and Radix use `checked` and `onCheckedChange`; Radix also accepts `checked="indeterminate"`. React Aria uses `isSelected`, `isIndeterminate` and `onChange`.
Set `animation="expressive"` on an individual checkbox to emphasize its state change. Omit the prop for the standard treatment, especially in dense tables. Expressive motion respects reduced-motion preferences.

Props: `checked`, `defaultChecked`, `onCheckedChange: (checked: boolean) => void`, `label`, `disabled`, `indeterminate`, `size` (xs..xl), `hint`, `error`, `id`, `name`, `value`, `form`, `required` and ARIA attributes. Named checkboxes submit their value when checked, with `on` as the browser default.

### `Switch`

Use a switch for an on/off preference. Give it a stable label that names the setting in either state. Space toggles a focused switch. Use `hint` or `aria-describedby` to explain its effect and `error` for a validation message.

Root `Switch` supports `checked` with `onCheckedChange`, and `defaultChecked` for an uncontrolled value. `name`, `value`, `form`, `required` and `disabled` follow native checkbox behavior. The ref reaches the native input. The default track is 40px wide. Omitting `size`, passing `"default"` or passing `"md"` selects this width. Use `xs` for 26px, `sm` for 32px, `lg` for 48px and `xl` for 56px.

The optional library entries use the same Forge track and thumb for their corresponding sizes. Base UI and Radix use `checked`, `defaultChecked` and `onCheckedChange`. React Aria uses `isSelected`, `defaultSelected`, `isDisabled` and `onChange`. Its children can supply a clickable label. Use its `variant="card"` to make the entire setting a single label with a trailing track. In a composed card, name the switch with `aria-labelledby` and associate its explanation with `aria-describedby`. All entries respect the reading direction and reduced-motion preference.

### `SwitchGroup`

Use `items: { id, label, hint?, checked, name?, value?, required? }[]` and `onChange(id, checked)` for a controlled list of independent preferences. Clicking a setting's label toggles its switch. Set `disabled` to disable the group.

### `Radio`
Single radio.

Props: `checked`, `defaultChecked`, `onCheckedChange: (checked: boolean) => void`, `label`, `description`, `disabled`, `size` (xs..xl), `id`, `name`, `value`, `form`, `required` and ARIA attributes.

### `RadioGroup`
Multiple radios.

Props: `value`, `defaultValue`, `onValueChange: (value: string) => void`, `options: RadioOption[]`, `id`, `name`, `form`, `label`, `hint`, `error`, `required`, `orientation` (`'horizontal' \| 'vertical'`), `size` (`'sm' \| 'md' \| 'lg'`). The group submits the selected option under `name`.

### `RadioCardGroup`
Cards instead of plain radios.

Props: `value`, `defaultValue`, `onValueChange`, `options: RadioCardOption[]`, `id`, `name`, `form`, `label`, `hint`, `error`, `required`, `columns` (`1 \| 2 \| 3 \| 4`). Native radio keyboard navigation is available in both group variants.

### `Slider`

Use array values for the standard track: one item for one handle, two for an interval, or more for multiple thresholds. Use orientation="vertical" for an upright track. The root entry also accepts scalar numbers and configured two-handle fields. It accepts a `[number, number]` pair via `value` or `defaultValue` and returns a pair from `onValueChange`. Set `minDistance` to keep the handles apart. Use `minLabel` and `maxLabel` for their accessible names. Supply `minName` and `maxName` for separate form fields or one `name` for both. The ref reaches the single input or the minimum handle.

Use Slider for both single and multiple handles. The Base UI and Radix entries use onValueChange. React Aria uses onChange and the minValue and maxValue props.

### `NumberInput`
Find NumberInput in the Input guide. Each activation of + or − applies exactly one step, including after a long press. Use a fractional step explicitly when the quantity allows it.

Props: `value: number | ''`, `onValueChange: (v: number | '') => void`, `min`, `max`, `step` (default `1`), `precision`, `label`, `hint`, `error`, `required`, `placeholder`, `disabled`, `readOnly`, `size` (xs..xl), `variant` (`'default' \| 'stepper' \| 'inline'`), `showButtons` (default `true`), `allowEmpty`, `prefix`, `suffix`.

Use `defaultValue` for uncontrolled inputs. Pass `id` for an external label and `name` to submit the numeric value without prefixes or suffixes. `form` selects an external native form owner, and `onBlur` receives the field's blur event.

### `PasswordInput`
Password field with visibility toggle.

Props: `label`, `error`, `hint`, `icon`, `size` (xs..xl), `showToggle` (default `true`), `onValueChange: (value: string) => void`, plus native input attributes.

The leading icon and trailing visibility control follow the field’s reading direction. Set `showPasswordLabel` and `hidePasswordLabel` to name the two actions in the language of the form.

### `TagInput`
Use this Input example for free-form labels. Use `MultiCombobox` for several choices from a supplied list and `EmailTagInput` for email recipients.

Props: `value: string[]`, `onChange: (tags: string[]) => void`, `placeholder`, `label`, `hint`, `error`, `required`, `disabled`, `readOnly`, `maxTags`, `allowDuplicates`, `validateTag: (tag) => boolean | string`, `transformTag: (tag) => string`, `separator` (string or regular expression), `size` (xs..xl), `variant` (`'default' \| 'pills'`).

Enter, comma and semicolon commit a tag. Backspace in an empty field removes the last tag. The `separator` prop splits additional delimiters while typing. Use `defaultValue` for uncontrolled state and native reset. Use `id` for an external label, `name` for one form entry per tag, and `form` for an external form owner. Read tags with `FormData.getAll(name)`.

### `EmailTagInput`
`TagInput` pre-wired with email validation. Same props minus `validateTag`/`transformTag`.

### `PhoneInput`
International phone input.

Props: `value`, `onChange: (value, country) => void`, `defaultCountry` (default `'FR'`), `label`, `placeholder`, `error`, `hint`, `disabled`, `size` (xs..xl).

Use `defaultValue` for uncontrolled state, `id` for an external label, `form` for an external form owner, and `required` to require a number. Set `name` to submit the dial prefix and digits as one value.

### `DatePicker`
DatePicker opens the Forge date-selection calendar with compact ghost selects for the month and year. Choosing a day updates the field and returns focus to its trigger. Pass `defaultValue` for an uncontrolled field that restores its initial local date on form reset. Pass `value` and `onChange` for controlled selection. Compose `Popover` and `Calendar` for a custom trigger.

Props: `value: Date | null`, `onChange: (date: Date | null) => void`, `label`, `placeholder` (default `'Select a date'`), `minDate`, `maxDate`, `locale` (default `'en-US'`), `disabled`, `error`, `hint`, `clearable` (default `true`), `size` (`'sm' \| 'md' \| 'lg'`), `required`, `id`, `name`, `form`, `aria-label`, `aria-describedby`.

Set `name` to submit a local `YYYY-MM-DD` value. Use `form` to associate an external form and handle the form's `onReset` to restore the controlled `value`. In the calendar, arrow keys move among days, Home and End move within a week, and Page Up and Page Down move by month, or by year with Shift. Escape closes the popup and restores focus to the trigger.

**Range mode**

Use `<DatePicker mode="range" value={range} onChange={setRange} />` for two linked fields. The end observes both `minDate` and the current start. Clearing the start or moving it after the end clears the end. Set `startName` and `endName` to submit the two dates as separate fields.

Props: `value: DateRange` (required), `onChange: (range: DateRange) => void` (required), `label?`, `startPlaceholder?` (default `'Start'`), `endPlaceholder?` (default `'End'`), `minDate?`, `maxDate?`, `locale?`, `disabled?`, `error?`, `hint?`, `clearable?` (default `true`), `size?: 'sm' \| 'md' \| 'lg'` (default `'md'`), `required?`, `startName?`, `endName?`, `form?`.

`DateRange`: `{ start: Date | null; end: Date | null }`.

### `DateTimePicker`
Date and time picker that pairs the shared Forge calendar with time controls. Confirm the selection with OK. Uses the same form integration as `DatePicker` and submits a local date-time value.

Props: the single-date field props plus `format` (`'12h' \| '24h'`, default `'24h'`), `minuteStep` (default `1`), `showSeconds` (default `false`).

### `TimePicker`
Use this field for a local time of day. For a date and time together, use `DateTimePicker`. Use `defaultValue` for an uncontrolled field or `value` with `onValueChange` (alias `onChange`) for a controlled field. Confirm commits the draft. Cancel and Escape discard it.

The value uses `HH:mm` or, with `showSeconds`, `HH:mm:ss`. Set `format="12h"` for AM/PM display. Arrow buttons and arrow keys follow `minuteStep`; typing digits enters an exact minute. Use `name`, `form` and `required` for native submission and validation. Associate a visible `label` or provide an accessible name. Use `hint` and `error` for feedback.

### `TimeRangePicker`
Start and end time pair. Pass `startTime` and `endTime` with `onChange(start, end)` for a controlled range, or initialize with `defaultStartTime` and `defaultEndTime`. Set `startName` and `endName` to submit the endpoints independently. Both fields share `format`, `minuteStep` and `showSeconds`. Use `label` for the group and `startLabel` and `endLabel` to name its endpoints. Overnight windows can end earlier on the clock than they start.

### `ColorPicker`
Use the default popover for a compact color field, or `presentation="inline"` for a visible editor. Give the field a `label`. Use `value` with `onChange` for a controlled selection, or `defaultValue` for local state (default `#8b5cf6`).

`colors` defaults to `PRESET_COLORS`; pass an empty array to omit the palette. `showArea` adds a saturation/brightness area and hue slider, `showAlpha` adds opacity, and `showInput` adds hexadecimal entry. All three default to false. Other options are `disabled`, `hint`, `error` and `size="sm" | "md" | "lg"`.

Use `showFormatSelector` to offer editable HEX, RGB (0–255), HSL and HSV (hue in degrees, other channels in percent) in either presentation. It includes the input fields and starts in HEX. Enable `showAlpha` for an additional opacity channel. Switching formats preserves the exact color and opacity. Edits still emit hexadecimal values via `onChange`.

Preset selections emit the supplied string. The editor emits lowercase `#rrggbb` for opaque colors and `#rrggbbaa` for translucent colors. Short hex expands on Enter or blur. In the area, Left/Right change saturation and Up/Down change brightness; Shift increases the step. In a palette, arrow keys move focus and Space/Enter select.

`ColorSwatch` shows `color` at `size` (default 24). Supply `onClick` to make it an accessible button, with `selected` and `disabled` as appropriate.
`ColorPalette` accepts `value`, `onChange`, `colors`, `size`, `disabled` and an optional `aria-label`.

### `FileUpload`
File picker with drop support in `dropzone` and `compact` variants.

The full dropzone uses `dotPattern="hover"` by default. Its solid border becomes dashed on hover or while dragging files over it. Choose `always` for a persistent dashed border or `none` for a solid border. Hover and file dragging retain separate surface and border colors in all three modes.

All three variants show their configured type, size and multiple-file limits before selection. Use `label` for the picker action and `description` for task-specific guidance. When composing a labeled `Field`, the visible trigger accepts its generated ID, validation state and help text alongside the upload limits. The `button` variant uses a Forge secondary button. The other variants also open the native picker with Enter or Space.

Set `motion="expressive"` to briefly confirm accepted files with a checkmark in the trigger. This feedback runs once per accepted batch from either the picker or the drop target. The default `none` and reduced-motion preferences keep the trigger still. The file rows show any subsequent upload progress.

Use `name` to include accepted files in native `FormData`, `form` to specify an external form owner, and `required` for a mandatory selection. Set `accept` to comma-separated extensions or MIME types, `maxSize` in bytes, `multiple` for multiple files, and `maxFiles` for the selection limit (default 10). `onFilesSelected` receives accepted files from the current batch, `onFilesChange` receives the full selection, and `onFilesRejected` reports rejected files and reasons.

Pass `upload(file, { signal, onProgress })` to start uploads immediately. Pass the signal to the transport and report progress as a percentage. Forge handles progress, errors, cancel and retry. Disable image thumbnails with `showPreview={false}`. Upload and form workflows retain file rows so users can manage the selection.

### `AvatarUpload`
Single-image picker with a local preview.

Props: `currentImage`, `onImageSelected: (file: File) => void`, `onFileRejected`, `maxSize` (bytes), `label`, `size` (default `100`), `disabled`.

### `Combobox`
Autocomplete select. Arrow keys move through available options, Enter selects, and Escape dismisses the popup and restores focus. Give the field a visible label or accessible name. Custom option content should be presentational.

Props: `options: ComboboxOption[]`, `value`, `defaultValue`, `onValueChange: (value: string) => void`, `id`, `name`, `form`, `placeholder`, `searchPlaceholder`, `label`, `hint`, `error`, `required`, `emptyMessage`, `disabled`, `clearable`, `creatable`, `onCreate: (value) => void`, `renderOption`, `aria-label`, `aria-labelledby`, `aria-describedby`. `name` includes the selected value in `FormData`. `required` uses native form validation.

### `MultiCombobox`
Multi-select combobox. `name` serializes one `FormData` entry per selected option, and `defaultValue` supplies the uncontrolled reset value. A `value` prop leaves the selection under the caller’s control.

Selecting a suggestion clears the query for the next choice. Backspace in the empty input removes the last selected value. Set `autoHighlight={false}` to require an arrow key before Enter selects a suggestion.

Props: `options: ComboboxOption[]` (required), `value?: string[]`, `defaultValue?: string[]`, `onValueChange?: (value: string[]) => void`, `id`, `name`, `form`, `placeholder`, `label`, `hint`, `error`, `required`, `emptyMessage`, `disabled`, `maxSelections?: number`, `aria-label`, `aria-labelledby`, `aria-describedby`.

### `Cascader`
Use Cascader when the user chooses one destination through a hierarchy, such as a country and city or a folder and subfolder. Use Combobox for a flat list of suggestions. Each option has a stable string `value`, a display `label` and optional `children`, `icon` and `disabled`. Values must be unique among siblings.

Pass `value` and `onChange` for controlled selection, or `defaultValue` to initialize an uncontrolled field. Selecting a leaf returns both the values for storage and the labels for display in root-to-leaf order. Clearing returns two empty arrays. Keep `displayFormat="path"` when different branches contain the same leaf label. Use `displayFormat="label"` when the leaf is unambiguous. Both formats return the full path.

Use `searchable` for longer lists so people can find a destination by a parent or leaf label. The default `expandTrigger="click"` works with touch. Use `label` to identify the field, `hint` for instructions and `error` for feedback. `clearable`, `disabled` and `required` configure the field. Check the API reference for the complete prop list.

### `MentionInput`
A native textarea with a suggestion list. Supply `users: MentionUser[]` and either `defaultValue` or controlled `value` with `onChange(text, mentions)`. Each record identifies its selected user and contains UTF-16 offsets into the returned text (start inclusive, end exclusive). Keep those records together with the text when saving it.

`trigger` accepts a literal prefix or an array of prefixes and defaults to `'@'`. Use `placement="top"` to prefer suggestions above the field. Arrow keys move through suggestions, Enter selects, Escape closes and Tab leaves the field. Use native `id`, `name`, `form`, `required`, `readOnly`, `disabled`, `maxLength` or a textarea ref as needed. Supply a visible `label` or connect an external one. `hint` and `error` are linked to the field.

### `MentionDisplay`
Renders `text` with the supplied `mentions`. Pass `onMentionClick` to make each mention a keyboard-operable button. Stale or overlapping ranges are skipped so the original text stays intact.

### `Rating`
Controlled star rating input. Pair value with onChange, give the group a label, and use allowHalf for half-step pointer and keyboard selection.

Props: `value`, `onChange`, `max` (default `5`), `size` (`'sm' \| 'md' \| 'lg'`), `color` (default warning), `readOnly`, `allowHalf`, `showValue`, `label`.

### `RatingDisplay`
Read-only rating summary. Props: `value`, `max`, `size` (`'sm' \| 'md'`), `color`, `showCount`.

### `Form`, `FormField`, `FormActions`
Use these public exports to manage form values, validation, and submission. Interactive examples and integration guides are under [Forms](https://forge.webba-creative.com/docs/forms).

`Form` accepts native form attributes, including `id`, `aria-label`, `autoComplete` and `noValidate`. Associate an external submit or reset button through `form={formId}`. Use `onSubmit(values)` for the validated payload, with native named entries and registered typed values. Use `initialValues` for reset defaults, or `values` with `onValuesChange` for controlled state. The optional `onReset(values)` callback also receives the reset values. `onSubmitError` receives submission failures. `gap` defaults to `1rem`.

Pass regular JSX children or a render function receiving `{ pending }`. Use `loading={pending}` on the submit button to cover both field validation and an asynchronous save. Correcting a value or resetting while validation runs invalidates its result. An in-flight save retains its submission lock until the callback settles.

`FormField` uses Forge Field labels, descriptions and validation errors. It accepts `name`, `id`, `label`, `description` and `rules`. Forward `id`, `name`, `onBlur` and the supplied ARIA props to the focusable control when composing several elements. The field displays the rule error once and focuses the first invalid control on submit.

```tsx
<FormField name="email" rules={{ required: 'Email required' }}>
  {({ value, error, ...control }) => (
    <Input {...control} type="email" value={value as string} />
  )}
</FormField>
```

`FormActions` wraps buttons when space is limited. It accepts `children` and `align` (`left`, `center`, `right` or `between`, default `right`).

`FormRule`: `required?: boolean \| string`, `minLength?: { value, message }`, `maxLength?: { value, message }`, `pattern?: { value: RegExp, message }`, `validate?: (value) => string \| true \| Promise<string \| true>`.

### `InputGroup`
Compose an input or textarea with prefix, suffix and action addons using `InputGroupInput` or `InputGroupTextarea`, followed by `InputGroupAddon`. Use `InputGroupText` for static content and `InputGroupButton` for actions.

## Navigation

**Pick by orientation, not by use case:**
- `Navbar` is the **horizontal** primary nav. Top bar, logo on the left, items in a row. If your menu reads left-to-right, use Navbar.
- `Sidebar` is the **vertical** primary nav. Side column, logo at the top, items stacked top-to-bottom. If your menu reads top-to-bottom, use Sidebar. This holds whether the surface is docs, dashboard, settings, admin, or anything else with a vertical menu.
- `BottomNav` is the **horizontal** primary nav for mobile, fixed at the bottom edge.
- The pick is the menu's reading direction. Do not compose a Navbar plus a hand-rolled vertical list to fake a sidebar. Use `Sidebar`.

### `Navbar`
Top bar with logo, items, actions.

Use `logoType="icon"` for the Webba W or `logoType="wordmark"` for the full name. Set `logoSize` to a height in pixels or omit it to follow the navbar size and density. A custom `logo` replaces the built-in artwork.

For global search, pass `searchInline` with controlled `value` and `onChange`. `onSearchClick` opens search when the field is clicked; `searchInline.onSubmit` handles Enter with the current query. Keep both paths connected to the same results.

| Prop | Type | Default |
|---|---|---|
| `logo` | `ReactNode \| null` | Webba logo |
| `aria-label` | `string` | `'Main navigation'` |
| `mobileBreakpoint` | `number` | `1024` (container width in pixels) |
| `items` | `NavbarItem[]` | |
| `value` | `string` | `'home'` |
| `onNavigate` | `(id: string) => void` | |
| `actions` | `ReactNode` | |
| `actionsSize` | `ButtonSize` | `'md'` |
| `showSearch` | `boolean` | `true` |
| `onSearchClick` | `() => void` | |
| `sticky` | `boolean` | `true` |
| `floating` | `boolean` | `false` (center and inset the navbar surface) |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` (heights 56 / 64 / 80) |
| `background` | `'solid' \| 'transparent' \| 'glass' \| 'none'` | `'solid'` |
| `surface` | `'page' \| 'raised'` | `'raised'` for solid backgrounds |
| `itemsAlignment` | `'left' \| 'center' \| 'right'` | `'left'` |
| `density` | `'comfortable' \| 'compact'` | `'comfortable'` |
| `hoverEffect` | `'solid' \| 'pill' \| 'underline' \| 'highlight' \| 'none'` | `'pill'` |
| `layout` | `'nav' \| 'search'` | `'nav'` |
| `searchInline` | `{ value, onChange, placeholder?, onSubmit?, width? }` | Controls the search field on desktop and mobile |
| `scrollFade` | `boolean` | `false` |
| `scrollFadeThreshold` | `number` | `0` |
| `borderBottom` | `boolean` | `false` |
| `leftContent`, `centerContent`, `rightContent` | `ReactNode` | |
| `forceMobile`, `forceDesktop` | `boolean` | `false` |
| `height` | `number` (raw px override) | |

Use `searchInline` to insert an editable search field alongside the links. Pass the current value, onChange and onSubmit. Use `surface="page"` for a solid bar that joins the page surface. Use `hoverEffect="solid"` for a white active background following the theme radius. The `mobileTrailingAction` slot keeps an account action visible beside the mobile menu toggle.

`NavbarItem` supports `dropdownItems` (simple dropdown) or `mega` (multi-column panel).

`density="compact"` shrinks the whole bar: shorter height, smaller logo, tighter item padding, smaller fontSize and gap. A denser version of the same `size` preset (use it on app top-bars where space is tight).

`hoverEffect` controls how hover and active states are rendered on each nav item. The active item uses the same family (a pill stays pill, an underline stays underline). Pick `pill` for app-like nav with a sliding rounded background indicator, `underline` for editorial nav with an animated bottom bar, `highlight` for minimal text-only nav where the only feedback is a brand-coloured text shift, `none` to disable hover entirely.

`layout="search"` swaps the items row for a real centered `<input>` (logo / input / actions). Nav `items` are ignored in this mode; provide `searchInline.value` + `searchInline.onChange` to drive the controlled input. `onSubmit` fires on Enter. The input is anchored to the viewport center via the same 3-column grid Forge uses for `itemsAlignment="center"`. On mobile, the inline input is hidden and the existing search icon button is shown as the fallback (so `showSearch={true}` still matters on mobile in this mode).

### `BottomNav`
Start with `<BottomNav />` for the standalone floating capsule with Home, Favorites and Settings. In component galleries, center the bar directly on the preview surface. To customize it, provide three to five mobile destinations with short labels, Fluent icons and, optionally, a filled `activeIcon` for the current page. Use `defaultValue` for an uncontrolled selection or `value` with `onNavigate` for a controlled selection. A link destination accepts `href`.

`variant="fixed"` sits edge to edge and defaults to viewport positioning. The default `variant="floating"` detaches the surface from its edges and defaults to inline positioning. Set `position="inline"` to preview either style inside a panel. `activeIndicator` accepts `dot`, `pill`, `line` or `icon`. Supply `centerAction={{ label, icon, onClick }}` for an independent command. Pressing it keeps the current destination selected. Use `centerActionVariant="inline"` (default) inside the bar, `"raised"` for a button above its top edge, or `"notched"` for a lifted button with a curved cutout. Leave room above raised and notched actions.

With a center action, each group stays centered in its own half. A small inset brings neighboring destinations closer together when there is room. Each destination in a group has an equal-width target.

`safeArea` accepts `"auto"`, `"none"` or a number of pixels. Viewport positioning defaults to the device inset and inline positioning defaults to none. Reserve content space below a viewport bar. On iOS, use `viewport-fit=cover` in the viewport meta tag to expose the device inset.


### `Sidebar`

For composed application navigation use `SidebarProvider`, `Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, `SidebarFooter` and `SidebarInset`. Give each example one visible collapse control. Use `SidebarTrigger` in the inset to keep navigation accessible on mobile. `collapsible="icon"` preserves a narrow desktop rail. `offcanvas` hides it and `none` keeps it visible. The first two modes use a focus-managed mobile sheet. Use `variant="floating"` to inset the navigation, or `variant="inset"` to frame the adjacent SidebarInset content. Use the shared `useSidebar` hook for open state and Ctrl/Cmd+B for keyboard toggling. Navigation rows should be native links; use Base UI `render`, Radix `asChild`, or React Aria `href`. Keep sibling actions outside row links and buttons. Name each icon and show tooltips in collapsed mode. SidebarTrigger uses the button from the selected engine, including Base UI render, Radix asChild and React Aria onPress/isDisabled. React Aria SidebarGroupAction supports native button props, forwarded refs and press handlers together. For navigation defined as data, import `Sidebar` from `wss3-forge` and pass `sections`. This form manages its own drawer and navigation state. Its `collapsible` prop is boolean. `navigationEdgeToEdge` places the navigation scrollbar against the sidebar edge while retaining link padding and space after the last link. `SidebarSectionsProps` describes this configuration.

Use `SidebarCollapsibleGroup` for a named group of navigation rows that opens and closes. Pass a `label`, optional `icon` and the menu as children. Put an independent group command in the `action` slot as a labeled `SidebarGroupAction`. For example, the Folders disclosure controls visibility and the adjacent add button creates a folder. Use `open` and `onOpenChange` for controlled disclosure or `defaultOpen` for its initial state.

Both the composed and sections-based `Sidebar` accept `search`, `teamSwitcher`, `account`, `headerContent` and `footerContent`. Use the built-in controls for workspace navigation. Choose one prominent utility at the top of a sidebar: a Quick Create action or search. Do not stack a primary creation action directly against a search field. In a sections-based Sidebar, set `showSearch={false}` when creation is the main sidebar task; otherwise it may derive a search control from the navigation items even without an explicit `search` prop. Set `headerContentGap="var(--spacing-md)"` when a prominent header action needs breathing room before the first navigation item. Supply `compactHeaderContent` with an accessible icon button for that same action in the collapsed rail; its absence hides the expanded content there. Put any needed search elsewhere in the page. With `search={{ items, onSelect }}`, supply destination IDs, labels and optional icons. Choosing a result calls `onSelect(id)`; the component handles its command palette, focus and keyboard shortcut. Configure the team selector with `teams`, the selected team name in `value`, and `onChange(name)`. Each team has a name, optional plan and optional logo. Supply `onAdd` when team creation is available.

Use `account={{name, email, items}}` for the profile footer. The email and `avatarSrc` are optional. Set `label` for a localized accessible name. The account and search controls remain accessible from the icon rail. Use `headerContent` or `footerContent` for additional controls specific to the application.

Section-based navigation props:

| Prop | Type | Default |
|---|---|---|
| `mode` | `'inline' \| 'drawer'` | `'inline'` |
| `open` | `boolean` | `true` (drawer) |
| `onClose` | `() => void` | (drawer) |
| `position` | `'left' \| 'right'` | `'left'` (drawer) |
| `logo` | `ReactNode` | |
| `compactLogo` | `ReactNode` | (used when `collapsed` is `true`) |
| `sections` | `NavSection[]` | required |
| `value` | `string` | |
| `onNavigate` | `(id: string) => void` | |
| `showHeader` | `boolean` | `true` |
| `headerContent` | `ReactNode` | |
| `showSubmenuLine` | `boolean` | `true` |
| `search` | `SidebarSearchConfig` | optional search configuration |
| `teamSwitcher` | `SidebarTeamSwitcherConfig` | optional workspace selector |
| `showSearch` | `boolean` | `true` |
| `searchPlaceholder` | `string` | `'Search...'` |
| `searchShortcut` | `string` | `'Ctrl+K'` |
| `onSearchClick` | `() => void` | |
| `account` | `SidebarAccountMenuProps` | optional account footer |
| `footerContent` | `ReactNode` | |
| `bottomItems` | `NavItem[]` | |
| `background` | `'solid' \| 'transparent'` | `'solid'` |
| `width` | `number` | `240` |
| `drawerWidth` | `number \| string` | `'calc(100vw - 48px)'` (mobile drawer only) |
| `height` | `string` | `'100dvh'` |
| `accentColor` | `string` | `var(--active-color)` |
| `rounded` | `boolean` | `true` (drawer) |
| `collapsible` | `boolean` | `false` |
| `collapsed` | `boolean` | |
| `onCollapsedChange` | `(collapsed) => void` | |
| `resizable` | `boolean` | `false` |
| `minWidth`, `maxWidth` | `number` | `60`, `480` |
| `onWidthChange` | `(width) => void` | |
| `density` | `'comfortable' \| 'compact'` | `'comfortable'` |
| `hoverEffect` | `'bg' \| 'border-left' \| 'dot' \| 'highlight' \| 'none'` | `'bg'` |

For nested navigation, `SidebarMenuSub` shows a vertical line beside its children by default. Set `showLine={false}` on a composed submenu or pass `showSubmenuLine={false}` to a sections-based `Sidebar` to hide the line while preserving indentation. In section data, a parent item can set its own `showSubmenuLine` to override the sidebar setting for its immediate child list. If the expanded sidebar offers a search field, keep search accessible in icon mode and transfer focus to the opened field or palette.

Branding is optional. Supply `logo` and `compactLogo` only when the workspace needs a branded header. A short folder list can start directly with its search or navigation.

Give each sidebar one visible collapse control. The configured sidebar provides its own chevron when `collapsible` is enabled; set `showCollapseControl={false}` only when an adjacent button updates its controlled `collapsed` state. In a composed sidebar, place one `SidebarTrigger` in the header or in the adjacent content. With a team switcher in the header, place the collapse control in the adjacent content so the selector can occupy the available width. Render the Sidebar at the edge of its page shell without an extra padded frame around the icon rail.

The configured sidebar collapses to a 64px icon rail. A supplied square `compactLogo` replaces the expanded logo. Rail navigation uses 40px buttons with 20px icons and a grey divider between groups.

`density="compact"` tightens item padding (~40%) and the icon/label gap so ~30% more items fit at the same sidebar width. Icon sizes scale down (20→18 top-level, 16→14 nested) so the row keeps its proportions. Use for dense product sidebars where the user needs to see many sections at a glance.

Use `background="transparent"` when an inline sidebar shares a page surface. The mobile drawer has its own opaque surface. For destinations, set `href` on each leaf item to provide native links. An `onNavigate` callback lets ordinary clicks use client-side routing and retains modifier clicks for normal browser navigation.

`hoverEffect` controls the indicator drawn on hover and on the active item:
- `bg` (default): subtle background tint on hover, brand-color text on active.
- `border-left`: 3px left bar (brand on active, muted on hover).
- `dot`: small brand-tinted dot left of the icon (filled on active, ghosted on hover). Reserves an extra ~6-8px of left padding to fit the dot.
- `highlight`: text + icon shift to the brand colour on hover and on active. No bg, no bar. Minimalist editorial look.
- `none`: no hover or active surface feedback. The active item still gets the brand colour so it stays readable. Use sparingly (accessibility risk).
Sliding panels.

`Sheet`: shared dialog visibility and focus props, `position?: 'left' \| 'right'`, `size?: SheetSize`, `width?: number \| string` (overrides `size`), `title?`, `subtitle?`, `icon?: ReactNode`, `headerAction?: ReactNode`, `children?`, `footer?: ReactNode`.

Compose a sheet with `SheetTrigger`, `SheetContent side="top|right|bottom|left"`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody` and `SheetFooter`. Put the sole dismiss action in `SheetClose` or enable `SheetFooter.showCloseButton`; either suppresses the automatic header button. Use `SheetRoot` when composed parts live in custom components. In the React Aria entry, wrap the trigger button and the `Sheet` inside `SheetTrigger`.

On a wide panel, pass `closePosition` and `titlePosition` independently to `SheetContent`, `DrawerContent`, or a configured `Sheet`. Choose `"edge"` or `"content"` for each. The header dismiss control aligns to the right, while the title and description align to the left. With either option enabled, the other defaults to the content boundary. The body and footer share the centered content measure (32rem by default, configurable with `--forge-panel-content-width`). Use the automatic Sheet header close button or put one `DrawerClose` inside `DrawerHeader`. Keep footer dismissal in the footer when selected.

Use the docked presentation for an edge-to-edge panel. Pass `variant="floating"` to inset the panel on all sides. Set `width` in pixels or CSS units, for example `width={480}`, `width="65%"` or `width="100%"`. A floating panel keeps its outer gutter at full width. Apply these props to the configured `Sheet`, the compound `SheetContent`, or the React Aria `Sheet` panel.

For a bottom edge panel, use compound `Sheet` with `SheetContent side="bottom"` and place its actions in `SheetFooter`.

### `Tabs`
Compose `Tabs`, `TabsList`, `TabsTrigger` and `TabsContent`. Give the list an accessible name and each trigger and content a matching `value` without whitespace. Control the root with `value` and `onValueChange`, or initialize it with `defaultValue`. Arrow keys follow the orientation and skip disabled triggers. Use `activationMode="manual"` when changing panels has loading latency; Enter and Space then activate the focused trigger.

The list defaults to a neutral filled selection. Set `variant="line"` on `TabsList` for an underline, and `stretchLine={false}` to end that baseline at the last trigger. Inactive `TabsContent` elements retain their IDs and mount their content when selected.

### `Pills`
Use a named group of filter buttons with optional counts. Pass a string for single selection or an array with `multiple`. In both modes `onChange(id)` reports the activated ID. Disable one option with `options[].disabled` or the whole group with `disabled`. Arrow keys, Home and End move focus. Space and Enter activate the focused button. Buttons expose selection through `aria-pressed`.

For a single-choice shared track, set `mode="track"`. Use `value` and `onValueChange`, or `defaultValue` for an uncontrolled choice. The track accepts `size` (xs..xl, default `'md'`), `variant` (`'default' \| 'pill' \| 'ghost'`), `fullWidth` and `disabled`. Arrow keys select immediately, and the active option has a solid neutral fill and visible keyboard focus ring.

### `Breadcrumb`, `Breadcrumbs`, `PageBreadcrumb`
Use `Breadcrumb` as the named navigation landmark, `BreadcrumbList` as the ordered list, and `BreadcrumbItem` around each destination. Link ancestors with `BreadcrumbLink href="…"` and mark the last item with `BreadcrumbPage`. A `BreadcrumbSeparator` accepts custom children and otherwise uses a directional Fluent chevron. `BreadcrumbEllipsis` is decorative. Put it inside a named button when it opens a menu.

`Breadcrumbs` is the data-driven shortcut. Pass `items: BreadcrumbItem[]`, `separator`, `showHome`, `homeHref`, `onHomeClick`, `homeLabel`, `overflowLabel`, `maxItems`, or `size` (`'sm' | 'md' | 'lg'`). Intermediate destinations remain available through a menu when `maxItems > 1`. Importing `type BreadcrumbItem` still gives the record with `label`, `href`, `icon` and `onClick`.
`BreadcrumbLink` accepts native anchor attributes, `onClick` and `isActive`. For a router link in the main Forge entry, use `asChild` with one child or pass a `render` callback. Use `render` on the Base UI subpath and `asChild` on the Radix subpath. On the React Aria subpath, the collection determines the current item and places separators automatically. Customize a separator with `BreadcrumbItem separator={…}` or hide it with `separator={null}`.
`PageBreadcrumb`: `items`, `title`, `subtitle`, `actions`.

### `Pagination`
Numbered pagination. Use siblingCount to set the number of neighboring pages on each side. Set showFirstLast to false to show the current range without pinning either endpoint.

Props: `currentPage`, `totalPages`, `onPageChange`, `siblingCount` (default `1`), `showFirstLast` (default `true`), `size` (`'sm' \| 'md' \| 'lg'`).

### Pagination links

Use `Pagination` with `PaginationContent`, `PaginationItem` and `PaginationLink href="…" isActive` for addressable pages. `PaginationPrevious` and `PaginationNext` take translated `text` and accessible labels. Use `PaginationEllipsis` for an omitted range. These parts are available through each primitive entry point. Keep `currentPage`, `totalPages` and `onPageChange` on the root package’s data-driven Pagination for local result sets.

### `TablePagination`
Minimal variants.

`TablePagination`: adds page-size selector. Props: `currentPage`, `totalPages`, `totalItems`, `itemsPerPage`, `onPageChange`, `onItemsPerPageChange`, `itemsPerPageOptions` (default `[10, 25, 50, 100]`).

### `Stepper`, `StepContent`, `StepActions`, `useStepper`
Use `Stepper` to navigate a finite workflow or display its current stage. Supply an ordered `steps` array with stable `id` and `title`. Each item accepts `description`, `icon`, `optional`, `disabled` and `completed`. Disabled steps are skipped. Set `completed` explicitly when position alone does not determine completion.

Use `defaultStep` for an uncontrolled starting index or `currentStep` with `onStepChange` to control it. Indices start at zero. Pass `currentStep` alone for a passive tracker. Name the sequence with `aria-label`. The default variant shows titles and descriptions and stacks in narrow containers. Choose `simple` for numbered markers or `dots` when the surrounding content identifies each stage. All variants support horizontal and vertical `orientation`. The active marker uses `color`, which defaults to the brand accent.

Indicators allow direct selection by default. Use `linear` for a validated form so users can return to earlier stages and advance with Next. Set `allowClickNavigation={false}` to make indicators passive while keeping the actions available.

`StepContent` shows `children` for its zero-based `step`. Use `keepMounted` to preserve uncontrolled form state across visits. `StepActions` accepts `showPrev`, `showNext`, `showFinish`, `prevLabel`, `nextLabel`, `finishLabel`, `onFinish` and `isNextDisabled`. Supply `onFinish` for the final action. Apply `isNextDisabled` while the current stage is invalid or submitting.

`useStepper()` provides `steps`, `currentStep`, `totalSteps`, `goToStep`, `nextStep`, `prevStep`, `hasPrevious`, `hasNext`, `isCompleted`, `readOnly`, `orientation` and `variant`.

### `Footer`, `SimpleFooter`
Use the default footer for grouped navigation, with a brand mark, optional tagline and social links. The grid adapts to the width of its container. Pass `logo={null}` to omit the default Webba wordmark. When all brand content is omitted the sections use the full row. `logoHref` links the mark, `logoLabel` supplies its accessible name and `logoTarget="_blank"` explicitly opens a new tab. Provide accessible names for icon-only social links.

`sections: FooterSection[]` supplies headings and lists for grouped navigation. Choose `default` for brand and columns side by side, `stacked` for the brand above full-width columns, `split` for the brand opposite rows of links headed by category, or `inline` for compact groups of inline links. Use `directory` to lead with navigation and follow with brand, social links and legal information. Each branded layout keeps the tagline below the logo.

`variant="centered"` stacks the brand, `bottomLinks` and copyright. `variant="minimal"` shows copyright and bottom links in a wrapping row. `SimpleFooter` centers `companyName` and optional `links` in a compact footer. Set `text` for custom copyright.

Use a `FooterLink` with `href` for a native anchor and set `target` or `rel` when needed. A link can also have an `onClick` callback. Use only `onClick` for a button action such as cookie preferences. A label with neither property renders as plain text. Both footers accept native footer attributes. Import `FooterProps`, `SimpleFooterProps`, `FooterSection` and `FooterLink` from `wss3-forge`.

### `Command`, `CommandDialog`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandSeparator`, `CommandItem`, `CommandShortcut`

Use these parts for an inline command list or a dialog with application-specific actions. Use Fluent icons and group commands by purpose. The root, Base UI and Radix entries use cmdk filtering, item values, keywords and `onSelect`. The React Aria entry uses Autocomplete and Menu, with `id`, `textValue`, `isDisabled`, `onAction` and the menu’s `renderEmptyState`. A shortcut label is visual; bind the actual shortcut in the application.

Put a `Command` inside `CommandDialog` to share a palette between inline and dialog presentations. The dialog focuses the search input on opening. Use `initialFocusRef` when a different control should receive focus, and set `dismissAction` to choose a single visible dismissal.

Set `size="sm" | "md" | "lg"` on Command for row and input density. Use `width` independently for a preset or a CSS width such as `"32rem"`. Use `attribution="AI"` or `attribution="By Webba"` when the results have an identifiable source. On CommandDialog, `size` controls panel width and `width` overrides it with a preset or a CSS width. The dialog keeps a 1rem viewport gutter. A visible Escape button and the Escape key both close the dialog.

For search, control the dialog with `open` and `onOpenChange`. Render each result as a CommandItem and move its action to the selection handler. When your own search ranks results, set `shouldFilter={false}` on the cmdk Command.

### `TableOfContents`, `MiniTOC`
Page TOC.

`TableOfContents`: `items: TOCItem[]`, `value`, `onItemClick`, `title`, `collapsible`, `sticky`, `maxHeight`, `variant` (`'default' \| 'minimal' \| 'bordered'`), `autoTrack`, `scrollOffset`, `smooth`.
`MiniTOC`: compact horizontal TOC. Props: `items: { id, title }[]`, `value`, `onItemClick`, `autoTrack`, `scrollOffset` (default `100`), `smooth`.

### `Toolbar`, `ToolbarGroup`
Use `Toolbar` for several commands that act on the same content, such as text formatting or canvas zoom. Give it a name with `aria-label` or `aria-labelledby`. Supply `items`, compose controls as children, or combine both. Use `ToolbarGroup` to label related commands such as Undo and Redo. For tools that stay selected, compose the public `ToggleGroup` and `ToggleGroupItem` inside the toolbar. Use `type="multiple"` for independent formatting options and `type="single"` for an exclusive choice such as alignment. Selected tools use a solid neutral fill and an inverted glyph. Keyboard focus can move independently of selection.

A `ToolbarItem` has a stable `id`, a visible `label` or an icon with a meaningful `tooltip`, and an `onClick` handler. Pass `active={true}` or `active={false}` for a toggle to expose its pressed state. Omit `active` for commands such as Undo. Use `disabled` for unavailable commands. Items of type `separator` or `spacer` separate clusters and reserve space.

Tab enters the toolbar. The arrow keys move between enabled commands along its orientation. Home and End focus the first and last command. Set `loop={false}` to stop at the ends. Sizes are `sm`, `md` and `lg`. Use the default bar for a distinct surface, `ghost` inside an existing surface, and `floating` above a canvas.

### `Affix`, `StickyHeader`, `StickySidebar`, `ScrollIndicator`
Sticky helpers.

`Affix`: `offsetTop`, `offsetBottom`, `position` (`'top' \| 'bottom'`), `onChange: (affixed: boolean) => void`, `zIndex`.
`StickyHeader`: `offset`, `shadow` (default `true`), `blur` (default `true`).
`StickySidebar`: `topOffset` (default `80`), `bottomOffset` (default `24`).
`ScrollIndicator`: tracks document reading progress by default. Pass a scrollable element as `container` to track a local panel and place the bar inside a positioned wrapper. Use `label` to name the bar and `position` for the top or bottom edge.

### `NavigationProvider`, `useNavigation`
Lightweight nav-state context used by some components (like `Sidebar`). Wrap the app when you need shared nav state.

## Overlays and dialogs

<a id="overlay-decision"></a>
**Pick:**
- `Dialog`: focused task that interrupts the page (create, edit, confirm flow with form).
- `Sheet`: side panel for detail views or secondary content (row detail, filters). Right edge by default.
- `Drawer`: a swipeable panel for touch interactions, with optional snap points.
- `Sidebar mode="drawer"`: primary navigation on mobile. Use the sidebar's built-in drawer mode.
- `Popover`: anchored small surface (color picker, mini-form, helper). Closes on outside click.
- `DropdownMenu`: anchored menu of actions or options (overflow menu, row actions).
- Use `Tooltip` for a short hint available on hover or keyboard focus. Give icon buttons their own accessible name. Let longer or localized text wrap. Put links and buttons in a Popover. The default `motion="slide"` follows the side where the hint opens and respects reduced motion. Pass `motion="none"` for immediate display. Set motion on the compact Tooltip, on TooltipContent for Base UI or Radix, and on Tooltip for React Aria.
- `HoverCard`: hover-triggered popover when richer content is needed (user card on @mention).
- `AlertDialog`: a decision with explicit actions, or a single acknowledgement. Use a toast for an ordinary status update.
- Avoid: a hand-rolled fixed-position panel or absolute overlay.

### `AlertDialog`

For a configured confirmation, import AlertDialog from `wss3-forge` and pass `title` and `onConfirm`. The preset uses the same AlertDialog content, header, typography and footer as the compound API. Label the standard footer actions with `confirmText` and `cancelText`. Cancel is the sole visible dismissal control. Pass `variant="danger"` for irreversible changes or choose `confirmButtonVariant="secondary"` for a lower-emphasis confirmation. Set `loading` while a request is pending, then close the controlled dialog on success. Reset loading if a request fails so the user can retry or cancel.

Compose an `AlertDialogTrigger` and an `AlertDialogContent` within `AlertDialog`. Supply `open` and `onOpenChange` for controlled visibility or `defaultOpen` for an initial open state. Put a title, description and optional media in `AlertDialogHeader`, followed by `AlertDialogFooter` with one secondary `AlertDialogCancel` and one task-specific `AlertDialogAction`. The trigger, action and cancel accept Forge Button props.

Set `destructive` on `AlertDialogContent` when confirming irreversible changes. In the React Aria trigger composition, set it on `AlertDialog`. This supplies a warning icon beside the title and the solid `danger` Button variant with a white label for the confirmation. Use a specific action such as “Delete account”, and state what data will be lost. The transparent footer separates the actions from the message with a top border.

Choose `size="sm"` (20rem), `"md"` (24rem) or `"lg"` (36rem) on `AlertDialogContent`. Omitting the size or passing `"default"` uses the medium preset. Supply `width` for a custom width, such as `width={480}` in pixels or `width="min(36rem, 90vw)"`. The default entrance slides the panel up into place. Select `entrance="expressive"` to let the destructive icon or identifying media rise into the center and pause. The panel then expands around it as it settles into the header. A plain text header falls back to the slide entrance. Choose `entrance="none"` for instant opening. All entrances respect reduced motion. In React Aria's trigger composition, these presentation options go on `AlertDialog`.

`AlertDialogContent` also takes `dir`, `container`, an optional `initialFocusRef` and native div attributes. The default focus target is Cancel. Escape cancels and restores focus to the trigger. An outside click leaves the composed decision open. Call `event.preventDefault()` in an action handler to keep it open, including while validating input or awaiting a controlled operation.

For an acknowledgement, pass `title`, `description`, `buttonText` (default `'OK'`), `variant` (`'info' | 'success' | 'warning' | 'error'`), and optional `icon` directly to `AlertDialog`. Its one dismiss control accepts `buttonVariant="secondary" | "primary"` and defaults to secondary.

### `DropdownMenu`

Import `DropdownMenu` from `wss3-forge` for the configured form. Use the configured action menu for a flat list of commands, links or checked choices. Supply `items` or group related items in labelled `categories`.

Set an item's `checked` to a boolean for a `menuitemcheckbox`. Its check state comes from the caller and it stays open when activated, so people can change several values in one visit. Ordinary action items still close the menu. Do not add a decorative icon to a plain text Columns trigger.

Props: `trigger: ReactNode`, `items?: DropdownItem[]`, `categories?: DropdownCategory[]`, `side` (`'top' \| 'bottom'`, default `'bottom'`), `align` (`'left' \| 'right'`, default `'left'`), `width` (default `220`), `fullWidth`, `openOnHover`. Use `fullWidth` with a full-width Forge Button in an inspector footer. The menu opens above overflow containers and flips when the preferred side lacks space.

Use a named `Button` as a trigger. Plain text or other noninteractive content is also supported. Enter, Space and the vertical arrows open the menu. The arrows, Home and End navigate items. Escape returns focus to the trigger. Tab closes the menu and continues through the page.

For nested commands, import the composable menu parts from `wss3-forge/base-ui`, `wss3-forge/radix`, or `wss3-forge/react-aria`. Base UI uses `render` on the trigger. Radix supports `asChild` and item `onSelect`. React Aria uses `DropdownMenuTrigger` around the button and collection, item `id` and `onAction`. Keep checkbox and radio state outside the popup so choices survive closing and reopening. Each engine entry also accepts the configured `trigger` and `items` or `categories` props on its `DropdownMenu`. Choose either a configured trigger or composed children for each instance.

### `Dialog`

Compose `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter` and `DialogClose`. A footer or custom close suppresses the default header dismiss control. Supply one visible dismiss. Put actions in the footer and scrolling content in the body. Use `open` with `onOpenChange` to close after a successful submission. In the root entry, set `DialogContent size` to sm (380px), md (480px), lg (600px), a pixel number or a CSS length. Set `fullScreen` for a viewport-sized task. When an explicit `DialogPortal` is used, set `closeOnEscape` on that portal.

### `Empty`

Compose a brief `EmptyTitle` and `EmptyDescription` inside `EmptyHeader`. Set `level` on the title to fit the surrounding headings. Explain what belongs here or why the current filters returned no results. An action is optional. For an empty collection, offer the creation action. For filtered results, offer to clear the filters.

Use `EmptyMedia variant="icon"` for a decorative Fluent icon and the default media variant for avatars or illustrations. Put actions or a search field inside `EmptyContent`. Choose `direction="row"` for actions that should sit together and wrap on narrow screens. Give the main action a primary button and other visible actions secondary buttons.

`Empty` supports `default`, `outline` and `background` surfaces. The root, Base UI, Radix and React Aria entries share the same semantic components.

### `HoverCard`

Place a link with a real destination inside `HoverCardTrigger` for an inline profile or record preview. Keep essential information available at that destination for touch users. Use `Popover` for forms and actions. In the main entry, pointer hover or keyboard focus opens the preview after `openDelay` (300 ms). Moving from the trigger to the panel keeps it open. Leaving both schedules dismissal after `closeDelay` (180 ms). Escape and an outside press also cancel pending previews. The root supports controlled visibility, and its ref points to the mounted panel. Set logical or physical sides on `HoverCardContent`. Base UI sets delay on its trigger, Radix sets delays on the root and React Aria wraps its control and preview together.

### `InputOTP`

Use `InputOTP` with `maxLength` and consecutive zero-based `InputOTPSlot` indexes. Place slots in `InputOTPGroup` and add `InputOTPSeparator` between groups. Give the single native input a name and accessible label. The three backend entries share the input-otp library. Use the exported digit and alphanumeric patterns, pasteTransformer, onComplete, and aria-invalid as needed. Set `type="password"` for a masked PIN.

A required code uses `maxLength` as its minimum unless you supply `minLength`. Use `type="password"` to mask the characters in Forge slots. A custom `render` callback receives the original characters and owns its visual presentation. For letters or mixed codes, set `inputMode="text"` so mobile users can enter letters.

### `Message`

Compose `MessageAvatar`, `MessageContent`, `MessageHeader` and `MessageFooter` inside `Message`. Use `MessageGroup` for consecutive messages from a sender and align outgoing entries to the end. Use Bubble and Attachment for content, labeled buttons for actions, and a status Marker for typing. All three engine entries expose the same semantic elements.

The sender header stays at the logical start of the content column. Put delivery status and message-level actions in the footer, which follows the message side and wraps on narrow screens. The avatar aligns with the last surface above that footer. Use an empty `MessageAvatar` to reserve its column in grouped rows.

### `NativeSelect`

Use `NativeSelectOption` and `NativeSelectOptGroup` or native options. The main package fills the available width unless `fullWidth={false}`; backend entries size to their content by default. Use `visibleRows` for the HTML listbox height, `multiple` with `onValuesChange` for an array, and `name` for native submission. Use a label and the real disabled or aria-invalid state.

Width constraints on the control include its chevron. Disable a fieldset to disable its select, or an optgroup to make just that group unavailable. Use `form` to associate an external select with a form. Reset restores native defaults in uncontrolled mode and keeps the supplied selection in controlled mode.

### `ContextMenu`, `useContextMenu`
Use `useContextMenu()` to render a menu beside the invoking surface. Spread `getTriggerProps(items)` onto `ContextMenuTarget` or another focusable surface for right-click, Shift+F10 and touch long-press. The Base UI and Radix subpaths offer compound trigger, content, groups, submenus and checked/radio items. Use render on the Base UI trigger, asChild on Radix, and the React Aria trigger around Pressable and the menu collection. Set side on Base UI or Radix content and placement on React Aria. Keep checkbox and radio state in the caller, bind shortcut hints to real actions, and separate distinct action groups with ContextMenuSeparator or a data-driven divider item. On a focusable surface, pass each event and the items to `showContextMenu` from `onContextMenu` and `onKeyDown`. The menu then also opens with Shift+F10 or the Context Menu key. When using `ContextMenu` directly with `items`, `x`, `y` and `onClose`, `returnFocusTo` can identify the invoking element.
For a row’s ellipsis button, spread `getTriggerProps(items, { openOnClick: true, label: 'Actions' })` onto a named Forge Button, then render `ContextMenuComponent`. The visible label identifies the menu. The portal keeps actions accessible outside a scrolling table.
Set `side` and `align` on an anchored menu or in `getTriggerProps` to choose placement. For a composer toolbar, `side: 'top', align: 'start'` opens above the invoking button when space permits.

### `Popover`
Compose a named button in `PopoverTrigger`, then a `PopoverContent`. Use `PopoverHeader`, `PopoverTitle` and `PopoverDescription` to label and describe the panel. Keyboard activation focuses the first field and Escape returns focus to the trigger. The content accepts `side` (physical edges or `inline-start` / `inline-end`), `align`, numeric `sideOffset` and `alignOffset`, `width` and a portal `container`. Its default width is 288 px. A dimensions form can set 320 px. Use one compact trigger and keep panels closed in previews. Base UI composes with `render`, Radix with `asChild`, and React Aria with `PopoverTrigger` around a button and `Popover` containing `PopoverDialog`.

Props: `trigger`, `content`, `position` (`'top' \| 'bottom' \| 'left' \| 'right'`, default `'bottom'`), `align` (`'start' \| 'center' \| 'end'`, default `'start'`), `open`, `defaultOpen`, `onOpenChange`, `closeOnClickOutside`, `closeOnEscape`, `closeOnScroll` (default true), `width` (`number \| 'trigger' \| 'auto'`), `arrow`, `ariaLabel`. Use `initialFocusRef` to choose the first control on keyboard opening. The ref points to the floating panel.

### `Tooltip`

For composition use `TooltipProvider`, `Tooltip`, `TooltipTrigger` and `TooltipContent` at the root or in the Base UI and Radix entries. Base composes triggers with `render` and supports logical sides. Radix uses `asChild`. React Aria uses a `TooltipTrigger` containing a focusable control followed by `Tooltip`; configure placement on the tooltip. A disabled native button needs a separately focusable, named wrapper to expose its description.
Short supplementary information shown on hover or focus. The trigger references the tooltip with `aria-describedby`. Escape dismisses it and keeps focus on the trigger. Use Popover for content that needs interactive controls.

Props: `content`, `position` (default `'top'`), `delay` (ms, default `200`), `disabled`, `maxWidth`. The ref, `id`, `className` and `style` apply to the tooltip panel.

### `InfoTooltip`
Tooltip attached to an info icon. Props: `content`, `position`.

### `Tour`, `useTour`, `TourTooltipStatic`
Use `Tour` for a short walkthrough of controls people can use immediately. Give each step a brief title and a single instruction in `content`. Set `target` to an element, a function returning an element, or an existing CSS selector. A step without a target can introduce the tour in the center of the viewport. Set `disableInteraction` for a step that should only highlight its target.

Pass `open` and `onClose` to control visibility. Use `startAt` for the initial zero-based step. Use `current` with `onChange` to control the step externally. Completion calls `onComplete` and then `onClose`. Skipping or pressing Escape calls `onClose` alone.

Use `const tour = useTour('workspace-review')` with `open={tour.open}`, `onClose={tour.close}` and `onComplete={tour.complete}`. Call `tour.start()` from a visible action. `hasCompleted` records completion for the supplied key across visits when browser storage is available. Use `reset()` to clear the saved decision.

Use `TourTooltipStatic` for a standalone preview of the step card. Use `Tour` to guide people between live targets.

### `CookieConsent`, `useCookieConsent`

Mount one notice for each consent scope. Use `variant="banner"` along a viewport edge, `"floating"` for a corner notice, or `"modal"` for a dialog. For an embedded banner or floating notice, pass `placement="inline"`. Use `categories` to list the optional categories enabled by this application. Explain their purposes in `description`. Use the labelled accept, reject and customize actions to offer an explicit choice.

The component and `useCookieConsent(storageKey?)` share saved choices when their storage keys match. The default key is `forge-cookie-consent`. Optional categories start disabled. Read `isAnalyticsAllowed`, `isMarketingAllowed` or `isPreferencesAllowed` before initializing each integration. `onChange` reports a draft change, `onAccept` receives the saved preferences and `onReject` reports rejection.

Keep the component mounted and call `openSettings()` to edit the saved choice. `resetConsent()` clears it and starts a fresh prompt. Use a dedicated demo `storageKey` to test persistence across reloads or `persist={false}` for a temporary preview.

### Sonner

Import `Toaster` and `toast` from `wss3-forge/sonner` and install the optional `sonner` peer dependency. Mount one `<Toaster />` inside the app's `ForgeProvider`. It follows the Forge theme by default. Set `theme="light"`, `"dark"` or `"system"` to choose another appearance.

Use `toast(message, { description, action })` for brief feedback with an optional next step. An action takes a label and an `onClick` callback. Use `toast.promise(operation, { loading, success, error })` to update one notification as a task settles. Set `position` on the toaster for the whole app or on one toast to override its placement.

### `Toast` (Base UI entry)

The Base UI entry exports `Toaster`, `toast`, `createToastManager`, `useToastManager` and composable toast parts. Mount one Toaster per manager. Use `toast.add({ title, description, type })` for a notification. Supply `actionProps` for an optional action. An Undo callback should reverse the change and call `toast.close(id)`. Use `toast.promise` to replace a loading message with its success or error result in place. The Radix and React Aria reference guides direct new implementations to `wss3-forge/sonner`. Keep one notification manager per notification stream.

### `Notification` (via `NotificationProvider` + `useNotification`)

Render `Notification` inline when the status belongs to the current view. With `notify`, the five-second timer starts when a card becomes visible and pauses during hover or keyboard focus. Pass `duration: null` for a persistent notification. Additional cards wait when the visible slots are occupied.

`NotificationProvider` props: `position` (default `'top-right'`), `maxVisible` (default `5`).
Choose top or bottom with left, center or right alignment. Set `entrance` to `slide`, `expressive` (icon first), or `none`. Individual `notify` calls can override the provider's position and entrance. Standalone cards also accept entrance and default to none.


`useNotification()` returns `{ notifications, notify, dismiss, dismissAll }`.

```tsx
const { notify } = useNotification()
notify({ title: 'New message', message: 'From John', variant: 'info' })
```

`NotificationData`: `id`, `variant` (`NotificationType`), `title`, `message?`, `duration?: number | null` (null = persistent), `actions?: { label, onClick, variant? }[]`, `avatar?`, `icon?`, `onClose?`, `timestamp?`.

### `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`

Compose a title, description and optional action as direct children of `Alert`. Choose `variant="success"`, `"info"`, `"warning"` or `"error"` for semantic feedback. Success and info use a polite status announcement. The default, destructive, warning and error variants use `role="alert"`. Supply a custom role when the announcement needs different urgency. Each slot forwards native div attributes and a DOM ref.

### `Bubble`, `BubbleContent`, `BubbleGroup`, `BubbleReactions`

Use Bubble for one message and BubbleGroup for consecutive messages from one sender. Use logical `align="start"` or `"end"`. Add static reactions with a descriptive accessible name or interactive reactions with named buttons. The Base UI content accepts a render element or callback, Radix accepts `asChild`, and the default and React Aria entries accept a render callback. Use ChatBox for a complete chat with a composer.

Reaction rows extend beyond the message edge. Leave enough room between messages and at the edges of a preview for the controls and their keyboard focus rings. A toggle reaction exposes its selected state with `aria-pressed`.

A bubble link uses the same content composition API with any of the six surface variants. Choose `default`, `secondary`, `muted`, `tinted`, `outline` or `destructive` on the parent. For a long reply, keep a summary visible and compose `Collapsible` inside the bubble for optional details.

### `Spinner`, `WebbaLoader`

`SpinnerIcon` is a 16px current-color SVG, exported as `Spinner` from each of the three registry entries. It accepts SVG attributes, refs and children. Name independent statuses and set decorative spinners inside labelled buttons to `aria-hidden`. The root `Spinner` also supports a visible label, size, color and thickness. Use an inline status close to the operation and respect reduced motion.

`Spinner`: `size` (`'xs' \| 'sm' \| 'md' \| 'lg'`, 12/16/24/32px, default `'md'`), `color` (default `currentColor`), `thickness` (default 2 SVG units), `label` (visible text). Supply `aria-label` for an icon-only status that needs a specific accessible name.

`WebbaLoader`: Webba "W" logo animation. Props: `size` (default `40`), `color`, `duration` (default `2`), `complete`.

### `SplashScreen`, `LogoSplash`, `MinimalSplash`, `BrandedSplash`

Full-screen branded loaders.

`SplashScreen`: `visible`, `variant` (`'powered-by' \| 'made-with' \| 'built-with' \| 'custom'`), `brandName`, `brandLogo`, `customText`, `backgroundColor`, `textColor`, `onComplete`, `duration`.

`LogoSplash`: `visible`, `backgroundColor`, `textColor`, `onComplete`, `loadingCycles`, `holdTime`.

`MinimalSplash`: `visible`, `logo`, `text`, `subtext`, `duration`, `onComplete`.

`BrandedSplash` takes `visible`, `logo` and `appName`. Its default layout displays the name and supports `tagline`, `version` and a custom `footer`. For a shared app launch screen, set `variant="app"` and supply the software's own logo. The logo is centered in the viewport, and `appName` provides the accessible name. The bottom signature defaults to ©, the current year and Webba Technologies. Set `publisher` to change the company name or `footer` to replace the signature.

### `Skeleton`, `SkeletonText`, `SkeletonCard`, `SkeletonTable`, `SkeletonAvatarGroup`, `SkeletonStatCard`

Loading placeholders that match real content shape.

`Skeleton`: `width`, `height`, `variant` (`'text' \| 'circular' \| 'rectangular' \| 'rounded'`), `animation` (`'pulse' \| 'wave' \| 'none'`).

All five presets accept the same optional `animation` as Skeleton. Set `aria-busy` on the region waiting for content.

`SkeletonText`: `lines` (default `3`), `spacing` (default `8`).
`SkeletonCard`: card-shaped skeleton.
`SkeletonTable`: `rows` (default `5`), `columns` (default `4`).
`SkeletonAvatarGroup`: `count` (default `3`), `size` (default `32`).
`SkeletonStatCard`: stat-card shaped skeleton.

## Data display

### `Table`
Compose a semantic table with `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableFooter` and `TableCaption`. Use the same parts with TanStack Table for custom filtering, sorting, pagination and selection as shown in the Data Table guide.

For static rows, pass `headers: string[]` and `rows: ReactNode[][]` directly to `Table`. This form supports `footer`, logical `columnAlign` values (`start`, `center`, `end`), `caption`, `aria-label`, `getRowKey`, `compact`, `className` and `style`.

For the built-in Forge data controls, pass `data` and `columns`.

| Prop | Type | Default |
|---|---|---|
| `data` | `T[]` | required |
| `columns` | `TableColumn<T>[]` | required |
| `keyField` | `keyof T` | `'id'` |
| `getRowKey`, `getRowLabel` | `(row: T) => string \| number`, `(row: T) => string` | |
| `getSubRows` | `(row: T) => readonly T[] \| null \| undefined` | |
| `expandedKeys`, `defaultExpandedKeys` | `readonly string[]` | |
| `onExpandedKeysChange` | `(keys: string[]) => void` | |
| `remote` | `TableRemoteState` | |
| `title`, `subtitle` | `string` | |
| `searchable` | `boolean` | `true` |
| `searchPlaceholder` | `string` | |
| `searchKeys` | `(keyof T)[]` | displayed column keys |
| `filters` | `TableFilter[]` | |
| `activeFilters` | `Record<string, string>` | |
| `defaultFilters` | `Record<string, string>` | |
| `onFilterChange` | `(key, value) => void` | |
| `selectable` | `boolean` | `false` |
| `selectedKeys` | `string[]` | |
| `defaultSelectedKeys` | `string[]` | |
| `onSelectionChange` | `(keys) => void` | |
| `sortable` | `boolean` | `true` |
| `defaultSort` | `{ key, direction }` | |
| `pagination` | `boolean` | `true` |
| `pageSize` | `number` | `10` |
| `pageSizeOptions` | `readonly number[]` |  |
| `onPageSizeChange` | `(pageSize: number) => void` |  |
| `striped`, `compact`, `stickyHeader`, `noPadding` | `boolean` | |
| `loading` | `boolean` | `false` |
| `error`, `onRetry` | `string`, `() => void` | |
| `emptyMessage`, `emptyIcon` | | |

Use `getSubRows` for child records and `getRowKey` or `keyField` for keys that are unique across the whole hierarchy. Only parents receive a disclosure. Use `defaultExpandedKeys` for initial expansion and `expandedKeys` with `onExpandedKeysChange` for controlled expansion. Local sorting orders siblings and pagination counts top-level rows. Local search and filters preserve matching paths through the hierarchy. The select-all checkbox applies to matching rows, including their collapsed descendants.
Pass `pageSizeOptions` to show a Forge Select inside the pagination footer. The current `pageSize` is always available as a choice. Changing it returns to page 1 and calls `onPageSizeChange` when supplied. For remote data, fetch the new size in that callback.
| `globalActions` | `ReactNode` | |
| `rowActions` | `(row: T) => DropdownItem[]` | |
| `bulkActions` | `(selectedKeys) => ReactNode` | |
| `onRowClick` | `(row: T) => void` | |

Provide stable, unique keys via `keyField` or `getRowKey`. Select all applies to matching local rows or the loaded remote page. Deselecting that scope preserves selection outside it.

`remote` accepts `{ query: { page, search, filters, sort }, onQueryChange, totalRows?, hasNextPage? }`. Provide the current page as `data`; Forge forwards query changes and does not reprocess those rows. The caller updates the query, manages requests and reports `loading` or `error`. Omit `totalRows` and provide `hasNextPage` if the response does not report a count. Query pages start at 1, and changing search, filters or sort returns to page 1.

### `Avatar`, `AvatarStack`, `AvatarGroup`, `AvatarCard`, `AvatarList`

For a custom profile, place `AvatarImage`, `AvatarFallback` and optionally `AvatarBadge` directly in `Avatar`. Use a meaningful image alt and readable fallback initials. A failed image falls back automatically. `AvatarGroup` accepts composed avatars and `AvatarGroupCount`, or the existing `users` data prop. Provide a descriptive accessible name when the count contains only a Fluent icon.

`Avatar`: `name?`, `src?`, `size?: 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` (default `'md'`), `color?`, `icon?`, `status?: 'online' \| 'offline' \| 'away' \| 'busy'`, `onClick?`.

`AvatarStack`: `users: { name?, src?, status? }[]`, `max?` (default `4`), `size?: 'xs' \| 'sm' \| 'md' \| 'lg'` (default `'sm'`), `onClick?`.

`AvatarGroup`: inline row plus label. `users: { name?, src? }[]`, `label?: string`, `max?: number` (default `3`). Internally renders an `AvatarStack` with fixed `size="xs"`.

`AvatarCard`: `name: string` (required), `src?`, `subtitle?`, `status?: 'online' \| 'offline' \| 'away' \| 'busy'`, `size?: 'sm' \| 'md' \| 'lg'`, `onClick?`, `actions?: ReactNode`.

`AvatarList`: `users: { name: string; src?; subtitle?; status? }[]`, `size?: 'sm' \| 'md' \| 'lg'` (default `'md'`), `onUserClick?: (user, index) => void`.

### `Badge`, `StatusBadge`, `PriorityBadge`, `CountBadge`

Badge variants are `default`, `secondary`, `danger`, `destructive`, `outline`, `ghost`, `link`, `primary`, `success`, `warning`, `error` and `info`. Sizes are `sm`, `md` (default) and `lg`. Add `dot` for a decorative status marker. Use `secondary` for routine labels and tags. Reserve the solid primary fill (`default` or `primary`) for emphasis. Both use white text on the Forge lavender theme. `danger` and `destructive` share a solid red fill and white text for critical states. `error` uses a tinted semantic fill.

For clickable badges, pass `href` to navigate or `onClick` for a native button. A removable badge has a separate `onClose` control. Give it `closeLabel` when its contents do not provide a plain text label. Use `render` on the Base UI and React Aria subpaths, or Radix `asChild`, when composing a router link.

`StatusBadge`: `status: 'active' \| 'inactive' \| 'pending' \| 'completed' \| 'error' \| 'draft'` (required), `label?: string`, `onClick?: () => void`. The status drives the underlying `Badge` variant and default label (e.g. `'active'` uses `success`, `'pending'` uses `warning`).

`PriorityBadge`: `priority: 'low' \| 'medium' \| 'high' \| 'urgent'` (required), `onClick?`. Low uses `default`, medium uses `info`, high uses `warning`, urgent uses `error`.

`CountBadge`: `count: number` (required), `max?: number` (default `99`). Renders `null` when `count <= 0`. Values above `max` display as `${max}+`.

### `Timeline`, `ActivityTimeline`

`Timeline`: `items: TimelineItem[]` (required), `variant?: 'default' \| 'compact' \| 'alternate'` (default `'default'`), `showConnector?` (default `true`), `color?` (default `var(--brand-primary)`).

`TimelineItem`: `id`, `title`, `description?`, `date?`, `time?`, `dateTime?`, `icon?`, `color?`, `status?: 'completed' \| 'current' \| 'upcoming'`, `actions?`, `onClick?`. Supply events in the intended reading order and label the ordered list with `aria-label`. An event with `onClick` has a keyboard-operable title. Buttons and links in its content keep their own actions. The alternate layout places cards on opposite sides in containers at least 32rem wide and along a single rail in narrower spaces. Use Stepper for a workflow with navigable steps.

`ActivityTimeline`: an ordered activity feed with Forge avatars. Each entry supplies `id`, `user: { name, avatar? }`, `action` and `timestamp`. Optional fields are `target`, `icon`, `color` and `dateTime`. Set `maxItems` to show the first N supplied entries, including zero. For both components, pair a localized date label with an ISO `dateTime` when the exact date is known.

### `Accordion`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger`, `AccordionContent`, `Collapsible`, `FAQAccordion`

Compose each `AccordionItem value="…"` with one `AccordionTrigger` and one `AccordionContent`. Give each item a unique value within its group. The trigger supplies a level-three heading. Wrap it in `AccordionHeader level={2}` (levels 1–6) to fit the surrounding document. Use `indicator` to replace the chevron or `indicator={null}` to omit it.

Use `type="single"` with a string `value` or `defaultValue` and `onValueChange(value: string)`. Add `collapsible` to allow closing the last open panel. Its empty value is `''`. With `type="multiple"`, use string arrays for the selection and callback. Supply a controlled value or an initial value. Groups support `disabled`, `orientation`, `dir`, `loopFocus`, and `variant="bordered"`.

Use `AccordionContent keepMounted` to preserve child state when closed. Arrow keys move among enabled group triggers, and Home and End focus the first and last. Horizontal navigation respects text direction.

Compact Forge items accept `value`, `title`, `subtitle`, `icon`, `badge`, `disabled`, and panel content as children. Compact panels preserve child state while closed.

`Collapsible`: single collapsible block. Props: `title`, `defaultOpen?`, `children`.

`FAQAccordion` takes `items: { question: string, answer: ReactNode }[]` and optional `multiple`.

Use `Collapsible variant="card"` for a bordered disclosure card.

### `TreeView`, `FileTree`

`TreeView`: `data: TreeNode[]`, `defaultExpanded: string[]`, `defaultSelected: string[]`, `onSelect: (node) => void`, `onExpand: (id, expanded) => void`, `selectable`, `multiple`, `checkable`, `onCheck: (ids) => void`, `showLines`, `size` (`'sm' \| 'md'`).

Use unique IDs across the tree and provide `aria-label` or `aria-labelledby`. Control expansion with `expandedIds` and `onExpand`, selection with `selectedIds` and `onSelectionChange`, or checks with `checkedIds` and `onCheck`. `defaultChecked` initializes an uncontrolled tree. Set `TreeNode.hasChildren` on a branch before its children arrive. Supply `TreeNode.loading` during its request and update `children` when the data is ready.

For navigation with a detail panel, set `expandOnClick={false}` so clicking a folder selects it while the chevron opens its children. The default is `true`.

Arrow keys move focus and expand or collapse. Horizontal arrows follow the reading direction. Home, End and typing a node name move focus without changing selection. Enter activates the node. In a checkable tree, Space changes its checkbox. A branch check applies to enabled descendants and partial checks are announced as mixed.

`FileTree`: presets `showLines={true}` and `size="sm"`.

### `Calendar`, `DateCalendar`, `CalendarDayButton`, `EventCalendar`, `MiniCalendar`

`Calendar mode="single"` takes a Date; `mode="multiple"` takes Date[]; `mode="range"` takes `CalendarDateRange` with `from` and optional `to`. Pass `selected` and `onSelect` together for controlled selection. `DateCalendar` explicitly renders the React DayPicker grid. Its props include `defaultMonth`, `month`, `onMonthChange`, `captionLayout`, `numberOfMonths`, `disabled`, `required`, `min`, `max`, `excludeDisabled`, `timeZone`, `locale`, `dir`, `showWeekNumber`, `modifiers`, `components` and the rest of the DayPicker API. `calendarSystem="persian"` uses the Solar Hijri calendar. Set `cellSize` to increase the day-cell size; wrap custom content in `CalendarDayButton` to retain keyboard focus handling. Its `locale` prop overrides the parent calendar locale for the day button’s `data-day` date string.

The Base UI and Radix subpaths export the Forge-styled DayPicker as `Calendar`. The React Aria subpath exports native `Calendar` and `RangeCalendar`, using internationalized date values and `value` / `onChange`. Both React Aria calendars accept `cellSize` as a number of pixels or a CSS length. Use `renderCell` for custom day content in React Aria. See the component guide for imports, package requirements, and mode-specific types.

Use `captionLayout="dropdown"` for the built-in month and year selects. Calendar uses small ghost triggers and supplies the localized options and navigation.

`Calendar` with no `mode`, or `EventCalendar`, shows a schedule with `events: CalendarEvent[]`, `selectedDate`, `onDateSelect`, `onEventClick`, `onDateDoubleClick`, `defaultView` (`'month' | 'week' | 'agenda'`), `showViewToggle`, `showNavigation`, `minDate`, `maxDate`, `weekStartsOn`, `locale` (a locale string), `renderEvent`, `renderDayContent`, and `color`.

`CalendarEvent`: `id`, `title`, `date`, `endDate?`, `color?`, `icon?`, `allDay?`, `time?`, `data?`.

Use the shared `EventCalendar` export for a schedule across all three primitive libraries. Keep event titles short enough to scan in the month grid. Supply a display time in `time`, put the room and purpose in `data.location` and `data.description`, and use `onEventClick` to show the full details on touch as well as desktop. The agenda groups events by day over a fourteen-day period.

`MiniCalendar`: small date picker. Props: `selectedDate?`, `onDateSelect?: (date) => void`, `events?: { date: Date \| string; color? }[]`, `weekStartsOn?: 0 \| 1`, `locale?: string`, `color?: string`, `minDate?: Date`, `maxDate?: Date`.

### `Descriptions`, `DescriptionList`

`Descriptions`: `items: DescriptionItem[]`, `title`, `columns` (`1 \| 2 \| 3 \| 4`, default `2`), `layout` (`'horizontal' \| 'vertical'`, default `'horizontal'`), `bordered` (default `true`), `size` (`'sm' \| 'md' \| 'lg'`), `labelWidth`, `colon` (default `true`).

`DescriptionItem`: `label`, `value`, `span?`. Use the grid for a record with several read-only fields. `columns` sets a maximum. The container width determines how many pairs fit per row, and each span is capped to that number. Choose vertical labels for long values. Values can contain text, numbers, links or badges. Numeric zero stays visible and missing values display a dash.

`DescriptionList`: compact native description list for a few related facts. Props: `items: { label, value }[]`, `direction` (`'horizontal' \| 'vertical'`), `gap`. Horizontal direction lets pairs wrap as space decreases. Both components keep each accessible term and definition together in source order.

### `SortableList`, `SimpleSortableList`

`SortableList`: `items: SortableItem[]`, `onReorder`, `onRemove`, `renderItem`, `handle` (default `true`), `removable` (default `false`), `disabled`, `gap`.

`SimpleSortableList`: `items: string[]`, `onReorder`, `onRemove`, `removable`, `disabled`.

Drag the handle with a mouse, touch or pen. Touching the row content allows normal page scrolling. Focus the handle and use Up or Down Arrow, Home or End to move an item. Set `showMoveButtons` for a single-tap alternative, especially when using whole-row dragging with `handle={false}`. Use stable `SortableItem.id` values and provide `label` for complex row content. Apply the reordered items in `onReorder` to commit the move.

## Charts

<a id="charts-decision"></a>
**Pick:**
- `LineChart`: single time series (one metric over time).
- `MultiLineChart`: compare two or more series on the same axis (portfolio vs benchmark).
- `StackedAreaChart`: share-of-total over time (allocation drift, cohort mix). Pass `normalize` for percent mode.
- `BarChart` / `GroupedBarChart`: categorical comparisons (revenue by region, plan adoption).
- `StackedBar`: single horizontal breakdown of a total (asset mix, capacity by team).
- `Sparkline`: inline trend in a row or KPI tile, no axes.
- `ChartLegend`: drop next to any chart that ships without an opinionated legend.
- Avoid: a third-party chart lib for any of the above; reach out only when none fit.

### Recharts adapter

Install `recharts` alongside Forge and import `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle` and `ChartConfig` from `wss3-forge/recharts`. This entry shares the Forge theme across Base UI, Radix and React Aria apps. Give the container a size and an accessible label. All three primitive stacks use this single optional chart entry. Pass cursor, animation, portal and position to ChartTooltip. Content accepts the Recharts controller bag, native HTML globals, aria/data attributes and custom style. Tooltip rows support sorting, filtering, deduplication and separators. Legend item callbacks receive the payload, index and event. Use containerProps for native container listeners. The configuration maps each series key to a label, optional icon, and either a color or light and dark theme colors. Series use `var(--color-KEY)`. Use the native Forge chart components for the data-driven API with opt-in `showTable`.

### `CartesianChart`

Give the figure a `title` and use `summary` to explain the pattern that matters. Put a date-range or series selector in `headerAction` when it controls this chart. Give the control an accessible name and update the plotted data with the selected range or series.

Pass ordered `data` rows with `label` and a `values` record keyed by each `series` item's unique `key`. A series supports `label`, `kind` (`bar`, `line`, or `area`), `color`, `unit`, and `formatValue`. Include a row with `null` values for a missing date. Zero and negative values are valid measurements.

Set axis labels and tick formatting with `xAxis` and `yAxis`. Omit `domain` for a scale derived from the data and thresholds, or pass an ascending pair of finite y-axis bounds. `thresholds` draws named reference values. Use the default Forge theme colors or supply a color per series.

Pass `barLayout="stacked"` to accumulate positive values above zero and negative values below zero within each category. With `barLayout="percent"`, positives total 100% and negatives total -100% independently. Use percentage points for the value axis, thresholds and any line or area in a percent chart. The readout and optional data table show each raw value and its share.

Pass `showTable` when readers need to open the source data as a native table. It defaults to `false` on Cartesian, area, composed, scatter, pie, donut, radar and radial bar charts. Keyboard and pointer inspection remain independently configurable.

```tsx
<CartesianChart
  title="Daily sales"
  summary="Returns drove sales below zero on Tuesday. Wednesday's data is unavailable."
  data={[
    { label: 'Mon', values: { sales: 420 } },
    { label: 'Tue', values: { sales: -160 } },
    { label: 'Wed', values: { sales: null } }
  ]}
  series={[{ key: 'sales', label: 'Net sales', kind: 'bar', unit: 'USD' }]}
  thresholds={[{ value: 400, label: 'Goal' }]}
  yAxis={{ label: 'USD' }}
/>
```

### Area, composed, scatter, and radial charts

`AreaChart` accepts the category rows and axis settings of `CartesianChart`. Every series draws a filled area, with breaks for missing values. Give each series a label and keep the zero baseline visible when a filled area conveys magnitude.

On `CartesianChart`, `AreaChart` and `ComposedChart`, use `interpolation="step"` for levels that change halfway between categories. The default is `linear`. Set `areaFill="gradient"` to fade each area’s series color down the plot. The default is `solid`.

`ComposedChart` uses the same category and value model. Specify `kind` for each series. Put comparable measures on a shared scale and use an explicit `barLayout` when bars need stacking.

`ScatterChart` accepts `series: readonly ScatterSeries[]`. Each series contains labeled points with numeric `x` and `y` values, with `null` for missing coordinates. Set each axis label, unit and domain independently. Incomplete points and points outside explicit bounds remain in the table.

`PieChart` accepts `data: readonly PieChartDatum[]` with labels and nonnegative measures. Use `variant="donut"` for an open center and `centerContent` for a total or label inside the ring. Set `legendPlacement="beside"` for a side legend that wraps on narrow layouts. Only positive finite values contribute to the total, and a measured zero keeps a zero percent share. The data table includes the original measures and their shares.

`RadarChart` takes one data row per spoke and accepts the keyed series model. Choose a consistent category order and apply a common domain to comparable scores. A missing score breaks the profile.

`RadialBarChart` uses a shared `domain` for separate concentric arcs. Supply `startAngle` and `sweepAngle` to control the scale's placement and span. A signed domain measures both gains and losses from zero.

### `BarChart`, `GroupedBarChart`

`BarChart`: `data: ChartDataPoint[]`, `height` (default `180`), `showLabels` (default `true`), `showValues` (default `true`), `animated` (default `true`), `horizontal` (default `false`), `color` (default brand), `barRadius` (default `6`).

`GroupedBarChart`: clustered bars. Props: `data: GroupedBarDataPoint[]`, `series: { name: string; color: string }[]`, `height` (default `200`), `showLabels`, `showValues`, `animated`, `horizontal`, `barRadius` (default `4`), `showLegend`.

### `LineChart`, `MultiLineChart`

`LineChart`: `data: number[]` (required), `labels?: string[]`, `width?: number \| string`, `height?: number`, `color?`, `fillColor?`, `showDots?`, `animated?`, `smooth?`, `showTooltip?`, `showGrid?`, `gridLines?: number`, `showYLabels?`, `showXLabels?`.

`MultiLineChart`: `series: LineSeriesData[]` (required), `labels?`, `width?`, `height?`, `showDots?`, `animated?`, `smooth?`, `showLegend?`, `showArea?`, `showGrid?`, `gridLines?`, `showYLabels?`, `showXLabels?`.

### `Sparkline`

`Sparkline`: `data: number[]` (required), `width?` (default `120`), `height?` (default `36`), `color?`, `trend?: 'up' \| 'down' \| 'neutral'`, `showTooltip?` (default `false`), `labels?: string[]`, `valueFormatter?: (value, index) => string`. With `showTooltip` the cursor snaps to the nearest data point and shows a small mono tooltip; pass `labels` (one per data point) to add an axis annotation, e.g. a date.

### `StackedAreaChart`

Stacked filled areas over time. Same prop conventions as `MultiLineChart`. Use it for allocation drift, cohort share of total, revenue by segment.

`StackedAreaChart`: `series: { name, data: number[], color }[]` (required), `labels?: string[]`, `height?` (default `240`), `normalize?: boolean` (default `false`, set `true` for percent-of-100 mode), `animated?`, `showGrid?` (default `true`), `gridLines?` (default `4`), `showXLabels?`, `showYLabels?`, `showTooltip?` (default `true`), `valueFormatter?: (value) => string`.

```tsx
<StackedAreaChart
  series={[
    { name: 'Equities', data: equities, color: 'var(--brand-primary)' },
    { name: 'Crypto',   data: crypto,   color: '#C8951E' }
  ]}
  labels={months}
  normalize
  showXLabels
  showTooltip
/>
```

### `StackedBar`

Single horizontal bar with multiple coloured segments. Distinct from the vertical `BarChart` (one bar per category): `StackedBar` shows a single breakdown like asset mix, plan distribution, capacity by team. Percent-based by default.

`StackedBar`: `data: ChartDataPoint[]` (required), `height?` (default `12`), `showLegend?` (default `true`), `animated?` (default `true`), `valueFormatter?: (value, total) => string`, `showTooltip?` (default `true`).

```tsx
<StackedBar
  data={[
    { label: 'Equities', value: 812000, color: 'var(--brand-primary)' },
    { label: 'Crypto',   value: 209000, color: '#C8951E' },
    { label: 'Cash',     value: 175000, color: 'var(--text-muted)' }
  ]}
  height={12}
/>
```

### `ChartLegend`

Reusable legend with colour swatch + label + optional mono value pill. Use it next to any chart that doesn't ship its own legend, or when you want a separate legend with custom layout.

`ChartLegend`: `items: { color, label, value?, shape? }[]` (required), `layout?: 'row' \| 'column'` (default `'row'`), `gap?: number`. Item `shape?: 'square' \| 'dot' \| 'dash'` (default `'square'`; `'dash'` renders as a dashed horizontal rule, ideal for a benchmark reference).

```tsx
<ChartLegend items={[
  { color: 'var(--brand-primary)', label: 'Portfolio' },
  { color: 'var(--color-error)',   label: 'S&P 500', shape: 'dash' }
]} />
```

### `KpiCard`

Use a descriptive label, a formatted metric and an optional comparison period. The headline uses tabular digits. The comparison and trend wrap to fit the available width. A plain metric needs only `label` and `value`.

Pass `icon` to place an icon opposite the label. Set its foreground with `color` and add context below the value with `subtitle`. Supply a numeric `change` and optional `changeLabel` to show a directional whole-percent comparison. Zero hides that comparison. An explicit `delta` takes precedence. Pass `chart` for a custom chart underneath.

`KpiCard` accepts `label`, `value`, `delta?: { text, tone?: 'up' \| 'down' \| 'flat' \| 'brand' }`, `sparkline?: number[]`, `sparkLabel?: string`, `sparkColor?: string`, `sparkWidth?: number`, `sparkHeight?: number`, `hoverable?` (defaults to whether `onClick` is set), `padding?: 'sm' \| 'md' \| 'lg'` (default `'md'`), and `onClick?`. Supply `sparkLabel` to describe a trend that adds information beyond the metric. A decorative trend may omit it. Give an actionable card a clear accessible name through its visible content, `aria-label` or `aria-labelledby`. Use `aria-describedby` for additional context.

```tsx
<KpiCard
  label="Net worth"
  value="$1,247,832"
  delta={{ text: '+11.40%', tone: 'up' }}
  sparkline={netWorthSeries}
/>
```

## Media

### `ImageGallery`, `ImageTile`, `Lightbox`, `ImagePreview`

`ImageGallery`: `images: GalleryImage[]` (required), `columns?: 2 \| 3 \| 4 \| 5` (default `3`), `gap?: number` (default `8`), `aspectRatio?: 'square' \| '4/3' \| '16/9' \| 'auto'` (default `'square'`), `rounded?: boolean` (default `true`).

`ImageTile`: `src` (required), `alt?`, `aspectRatio?: string` (default `'1 / 1'`), `rounded?` (default `true`), `onClick?`, `selected?`, `size?: 'sm' \| 'md' \| 'lg'` (default `'md'`).

`Lightbox`: `images: GalleryImage[]` (required), `currentIndex: number` (required), `onClose: () => void` (required), `onNavigate: (index: number) => void` (required).

`ImagePreview`: inline preview with zoom/pan. Props: `src` (required), `alt?`, `width?: number \| string` (default `'100%'`), `height?: number \| string`, `aspectRatio?: string`, `rounded?: boolean` (default `true`).

Pass an accessible `ariaLabel` to the gallery or lightbox when the default name needs context. Use `emptyMessage` for an empty gallery. The viewer traps focus, handles Escape, returns focus to the triggering tile, and offers retry after an image fails to load.

Each image can supply a lightweight `thumbnail` separately from the full-size `src`, plus `alt`, `title`, and `description`. The standalone `Lightbox` opens at viewport size, including from a scrolling panel. Left and Right select the previous and next images and keep the selected thumbnail visible. On touchscreens a horizontal swipe at 100% navigates, while dragging a magnified image pans it. Each zoom-out step recenters a panned image. The zoom percentage restores the centered view at 100%. Set `showThumbnails={false}` for a viewer without the filmstrip or `showDownload={false}` to omit the download action. Both default to true. Use the same options and an optional `ariaLabel` inside `lightboxOptions` on `ImageGallery` or `ImagePreview`.

Set `backdrop="translucent"` to show the page behind the viewer. The default `opaque` surface isolates the image. `showCaptions={false}` omits the visual title and description while preserving the image's alt text. Choose `animation="expressive"` to expand from the activated thumbnail. `ImageGallery` and `ImagePreview` provide that origin automatically. Closing an expressive viewer returns the displayed photo to its matching visible thumbnail, even after navigation, zoom or pan. A standalone `Lightbox` takes an optional `originRef` pointing to its opening image or control. Supply `getOrigin(index)` when the viewer can navigate to other thumbnails. Keep it mounted until `onClose` runs after the exit animation. If the matching thumbnail is unavailable, the viewer closes immediately. Without a usable origin it uses the standard entrance; reduced motion skips the transition. These appearance options also work inside `lightboxOptions`.

### `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`, `ImageCarousel`

Place `CarouselItem` elements inside `CarouselContent` and put `CarouselPrevious` and `CarouselNext` alongside it. Pass native Embla options through `opts`, plugin instances through `plugins` and receive the Embla instance through `setApi`. Unsubscribe listeners with `api.off` during cleanup. Give vertical content a defined height. Set `dir="rtl"` for right-to-left navigation. All three primitive subpaths use Embla. Customize the arrow element with Base UI `render` or Radix `asChild`. React Aria arrows support `onPress`, `isDisabled`, `isPending` and render-state callbacks.

Give each carousel a short accessible name that identifies its content. When arrows sit outside the viewport, reserve space for both buttons inside the surrounding panel, including at the narrowest width. Use `gap` for space between slides and `slidesToShow` for equal-width slides. If the interface shows a page counter, compute it from `selectedScrollSnap()` and `scrollSnapList().length`: a page can contain multiple slides. Refresh the counter on both `select` and `reInit` so it follows viewport changes.

For autoplay, use either Forge's built-in `autoPlay` or an Embla plugin. The optional `embla-carousel-autoplay` package should match the installed Embla version. Provide a visible playback control and respect reduced motion when supplying a plugin.

`Carousel`: compound `children`, `autoPlay?`, `interval?: number` (default `5000`), `showDots?`, `showProgress?`, `pauseOnHover?`, `slidesToShow?: number`, `gap?: number`. Use `opts={{ loop: true }}` for looping.

`ImageCarousel`: image-first carousel. Separate shape (not `GalleryImage[]`).

Props: `images: { src: string; alt?: string; caption?: string }[]` (required), `aspectRatio?: string`, `autoPlay?`, `interval?: number`, `showCaptions?`, `showDots?`, `showProgress?`. The gallery accepts native container attributes. Use `aria-label` to identify the collection or `aria-labelledby` to reuse its visible heading.

### `VideoPlayer`
Place the player in a container sized for the film. The bottom transport overlays the picture and fades during playback. A tap reveals it on touch devices. The settings button groups playback speed and caption language; the CC button toggles the chosen track. Fullscreen and picture-in-picture follow browser capabilities.

Props: `src` (required), `poster?`, `autoPlay?`, `muted?`, `loop?`, `controls?`, `width?: number \| string`, `height?: number \| string`, `onPlay?`, `onPause?`, `onEnded?`, `onTimeUpdate?: (currentTime, duration) => void`.

Use `ariaLabel` to name the player. Use a poster from the same film. Provide a `transcript` for a text alternative below the player. Provide `tracks` as WebVTT descriptors with `src`, `label`, `srcLang`, an optional `kind` (defaults to `captions`), and `default` where applicable. Use `crossOrigin` if the media and tracks are served with CORS enabled from a different origin.

### `AudioPlayer`

`AudioPlayer` takes a playable URL in `src`. Use the default layout for a track or episode, `variant="compact"` for an inline clip, and `variant="card"` to feature cover artwork. Supply `title`, `artist` and `cover` when available.

`showSkipControls`, `showLoop` and `showVolume` default to true in the default and card layouts and false in compact. Enable `showPlaybackRate` for spoken recordings. `skipSeconds` sets the jump length (10 by default). `loop` and `autoPlay` configure initial playback. Observe playback through `onPlay`, `onPause`, `onEnded` and `onTimeUpdate(currentTime, duration)`.

With at least 42rem of inner width, the player shows mute and volume inline on the right. In narrower containers, hover, focus or tap the speaker to open those controls. Play stays centered over the timeline with Repeat beside Forward. A card at 24rem or less of inner width places its square cover above the title and controls. Omit `cover` for text-only track details. Pass an interview or voice note's text through `transcript` to include a collapsed Forge Accordion below the controls.

All players support native `preload` (defaults to `metadata`) and `onError` for native media errors. Controls are keyboard-operable. The user can retry after a media error. Set `coverAlt` if audio artwork adds context beyond the title.

## Code

### Marker

Place a conversation event or a chronological boundary in `Marker`. Compose `MarkerIcon` for decorative icons and `MarkerContent` for readable text. Choose `default`, `border` or `separator`. Apply `role="status"` only to a live event, and opt in to reduced-motion-aware shimmer on its content. Use a native link or button for an interactive marker. Root, React Aria and Base UI accept an element or callback in `render`; Radix uses `asChild`. Pass `type="button"` when creating a form action in a callback. Keep meaningful separator labels readable with the default semantics. A static marker with a supplied accessible name is announced as a group.

### Kbd

Give symbolic keys a spoken name, such as `<Kbd aria-label="Command">⌘</Kbd>`. Set `aria-hidden="true"` on a decorative key hint when its enclosing control already communicates the action. Base UI and Radix use native keyboard elements. React Aria uses Keyboard and its slot context. For a menu shortcut, put `slot="keyboard"` on the outer group so the menu item references the whole combination.

### Input Group

Put each labelled control first in the DOM, then position its addons with `align`. Clicking static addon text focuses the group's editable control; buttons and other interactive addons retain their own focus. When using the labelled `Field` shortcut, pass its render-prop bindings to `InputGroupInput` or `InputGroupTextarea` so the label, description and validation reach the editable element.

Use `InputGroup` with `InputGroupInput` or `InputGroupTextarea`. Four logical positions on `InputGroupAddon.align` place prefixes, suffixes and toolbars: `inline-start`, `inline-end`, `block-start`, `block-end`. Use `InputGroupText` for units and a labelled `InputGroupButton` for field-specific actions. Buttons default to `type="button"`. Give the field a label independent of surrounding hints. Native `onChange` receives an event. Mark a custom control with `data-input-group-control=""`. React Aria supplies Group, Input, TextArea and Button; Base UI supplies Input and Button; Radix supports slotted buttons.

### Drawer

Use `Sheet` for a settings panel, a form or record details. Use `Drawer` when the interaction calls for dragging, snapping to intermediate positions or nested swipe gestures. `DrawerContent` accepts the same `variant="docked" | "floating"` and `width` options as `SheetContent`. Put those props on the panel so the overlay still covers the viewport.

Compose `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerBody`, `DrawerFooter` and one `DrawerClose`. DrawerContent creates the portal and overlay. Use bottom on mobile and a side panel when space allows. Vaul powers the Forge root and Radix versions with `direction`, `asChild`, `snapPoints`, `activeSnapPoint` and `setActiveSnapPoint`. Use `modal={false}` for non-modal panels; give snap-point interactions a keyboard alternative. Base UI and the optional `wss3-forge/react-aria/drawer` entry point use Base UI's native `swipeDirection`, `render`, `snapPoint` and `onSnapPointChange`. The latter needs `@base-ui/react`. For navigation use Sidebar. For the titled Forge overlay with a built-in header dismissal use Sheet.

### Data Table

Use the engine’s Table parts with TanStack row models for a custom data table. Keep selection keyed by stable record IDs through filtering, sorting and pagination. Keep at least one identifying data column visible. In a React Aria grid, mark a visible column as the row header and control its sort descriptor and selected keys from the same model.

For an expandable data-driven table, import Table from `wss3-forge`, pass `getSubRows` for direct children and `getRowLabel` for each parent’s disclosure. Use `defaultExpandedKeys` or the controlled pair `expandedKeys` and `onExpandedKeysChange`. Leaf records have no disclosure.

For a custom sorting/filtering grid, use the payments guide at `/docs/components/data-table`. It composes Forge `Table`, header, body, row and cell parts with `@tanstack/react-table` v9. Register the row-model features the screen needs, key selection by a stable record ID and expose sorting on its header with `aria-sort`. Give the current-page checkbox an indeterminate state for partial selection. `DropdownItem.checked` creates an accessible column visibility choice.

### `Collapsible`

Use `<Collapsible><CollapsibleTrigger>Details</CollapsibleTrigger><CollapsibleContent>…</CollapsibleContent></Collapsible>`. Control it with `open` and `onOpenChange` or initialize with `defaultOpen`. Use `keepMounted` on content to preserve form state. The compact `title`, `icon`, `variant` and `headerAction` form remains available. Put a separate action in `headerAction`. Base UI and Radix use their native open APIs. React Aria uses Disclosure's `isExpanded` and `onExpandedChange` on its entry point.

### `CodeBlock`, `InlineCode`, `CodeDiff`

Compose `CodeBlockHeader`, `CodeBlockTitle`, `CodeBlockActions`, `CodeBlockContent`, `CodeBlockLine`, `CodeBlockFooter` for file viewers. Pass original source to `CodeBlockCopyButton.value`. Use `lineNumbers`, `startLine` and `wrap` on the content, and choose line variants `default`, `highlighted`, `added` or `removed`. `useHighlightedCode(source, language)` provides renderable lines. The shared semantic code parts are available from all three engine entry points.

`CodeBlock`: `code` (string), `language` (default `'javascript'`), `showLineNumbers` (default `true`), `copyable` (default `true`), `showLanguage` (default `true`), `title`, `highlightLines: number[]`, `maxHeight`.

`InlineCode`: `children` (string), `copyable` (default `false`).

`CodeDiff`: `oldCode`, `newCode`, `language`, `showLineNumbers`.

## Utilities

### `Watermark`
Wrap the content that needs a repeated visual mark in `Watermark`. Use `text` for one line, an array for stacked lines, or `image` for a logo. Supply both `image` and `text` to show the text if the image fails to load. For a dialog or drawer rendered through a portal, wrap the content inside that surface.

For scrollable documents, wrap the content inside `ScrollArea` with `Watermark` so the pattern follows the full document.
Apply export watermarks during document generation when the mark must be included in the exported file.

Set `gap` to the horizontal and vertical space between marks (default `[100, 100]`) and `offset` to position the pattern. `width` and `height` size the image. Text follows the theme by default and accepts `color` and `fontSize` (16 px). The default rotation is −22° and the opacity is 0.15. Keep essential information such as a document's review status in the content so assistive technology can read it.

### `Highlight`
Use `Highlight` inside a search result or passage to mark literal matches in its original text. Pass a string or an array of terms as `query`. Matching proceeds left to right, with the longest matching term first at each position. Blank terms are ignored. Matches keep the source spelling, spacing and text metrics.

Set `caseSensitive` for exact case, `ignoreAccents` to match across combining diacritics, and `wholeWord` to require boundaries on both sides. Each option defaults to false. Letters, digits, combining marks and connector punctuation such as underscores are word characters. Set `highlightBg` and `highlightColor` together for a custom palette. Matched text uses native `mark` elements. The outer `span` forwards native attributes and refs.

### `TextTruncate`
Use `Text truncate` for a purely visual ellipsis. Use `TextTruncate` for a plain-text excerpt the reader can expand in place. Use `Collapsible` for a disclosure that contains structured content.

Pass `text` and a positive `maxLines` to limit the wrapped lines (three by default). A nonnegative `maxLength` limits the excerpt by characters instead. Supply both limits to use both. The toggle appears only while either limit hides content and remains available to collapse an expanded passage.

The character limit counts grapheme clusters, keeping joined emoji and combining accents together. Runtimes without `Intl.Segmenter` count Unicode code points.

Localize the action with `expandLabel` and `collapseLabel`. Their defaults are `'Voir plus'` and `'Voir moins'`. The toggle exposes its state to assistive technology and works inside forms.

### `CopyText`
Use `CopyText` for a value embedded in running text. Supply the complete clipboard value via `text`. Omit `children` to show that value or pass a short display label. For abbreviated content, choose a descriptive `aria-label`. Keep children non-interactive. For code, an `InlineCode` child without its own copy action preserves the inline typography.

The native button supports Enter, Space, `disabled` and refs. Use `successLabel`, `errorLabel` and `timeout` (2000ms by default) for feedback. The original value remains visible. `onCopy` runs after a successful clipboard write and `onCopyError` receives the error if it fails.

Props: `children`, `author`, `source`.

### `ChatBox`, `MiniChat`, `ChatComposer`

Use `ChatBox` for a conversation with a transcript and a composer. Pass the history in chronological order with stable IDs. Append the outgoing message in `onSend`. The application owns delivery, persistence and incoming replies. Use `typing` with `typingName` while a participant is composing, and supply `onAttach` when the application handles file selection.

Use the same `ChatComposer` below a custom transcript. Bind its draft with `value` and `onValueChange`. Enter sends the trimmed draft to `onSend`, clears the field, and returns focus. Shift+Enter adds a line. Pass `loading` during submission, `onAttach` for a file action, and `sendLabel` to name the send control.

The default `layout="inline"` keeps tools and input on one row. Use `layout="stacked"` for a multiline prompt with a toolbar underneath. Supply contextual controls through `actions`, keeping the send button at the opposite end of the toolbar.

Set `hasAttachments` when the draft contains a file. This enables sending without a caption and passes an empty string to `onSend`. The caller owns the attachments and clears them after sending.

ChatBox uses Forge `Message` for the sender, avatar and metadata, and `Bubble` for message content. Use those same primitives directly when composing an individual message elsewhere. Use a system message for a conversation event.

Props: `messages: ChatMessage[]` (required), `onSend: (content: string) => void` (required), `onAttach?: () => void`, `title?`, `subtitle?`, `avatar?: ReactNode`, `placeholder?: string`, `loading?: boolean`, `typing?: boolean`, `typingName?: string`, `height?: number \| string`, `headerActions?: ReactNode`.

`MiniChat` uses the same message data and composer in a compact widget. Use its default viewport placement for a floating launcher or `placement="inline"` to keep it inside an example or panel.

`ChatMessage`: `id`, `content`, `sender: 'user' \| 'assistant' \| 'system'`, `timestamp: Date`, `status?: 'sending' \| 'sent' \| 'delivered' \| 'read'`, `avatar?: string`, `avatarColor?: string`, `name?: string`, `attachments?: { name, url, type }[]`. Supply the participant's name and optional image URL. Forge Avatar handles initials and image fallback. Pass the same `avatarColor` used for that participant elsewhere to keep their identity consistent.

### `TimeAgo`

Display a timestamp alongside an activity, comment or upcoming event. Pass a `Date`, an ISO string with an explicit offset, or Unix milliseconds. The native `time` element exposes the exact ISO instant in `dateTime` and the local date in its title. Use `showTitle={false}` to omit the title. Invalid dates render nothing.

The default labels use compact English such as `5m ago`. Set `locale` to a BCP 47 tag such as `fr-FR` for localized relative text and an absolute title. Use `labels` to override individual phrases in the active language. Relative months and years use elapsed durations of 30 and 365 days. Future labels use seconds, minutes, hours or days.

Updates follow each label boundary automatically. Set a positive `interval` in milliseconds to use a fixed refresh cadence. Call `useTimeAgo(date, labels?, interval?, locale?)` for a live string, or `formatTimeAgo(date, labels?, now?, locale?)` for a one-off value. An explicit `now` in milliseconds makes formatter results reproducible.

### `ErrorBoundary`

Wrap independently recoverable views in this boundary. Its default fallback shows a plain Fluent warning icon, the error message and a Forge retry button. Supply a custom fallback when the raw error needs translating into user-facing guidance.

The built-in fallback appears immediately by default. Use `entrance="slide"` for a quick arrival from below or `entrance="expressive"` to show the warning icon first, then reveal the card around it. Both use the Forge motion preference. Custom fallbacks control their own presentation.

Pass `children` and optionally `fallback(error, reset)`, `onError(error, info)`, `onReset()` and `resetKeys`. Use `onError` to report the error and React component stack. Use `onReset` to clear failed state held outside the boundary before it renders its children again. A retry can still fail while its underlying cause persists.

While the fallback is visible, adding, removing or changing a reset key retries the subtree. Keys are compared using `Object.is`. Use a stable document ID or route as a key. Handle errors from event handlers and independent asynchronous callbacks at their call site.

### `VirtualList`

Windowed list for large datasets. Only rows inside the viewport (plus `overscan`) are mounted.

Props: `items: T[]` (required), `renderItem: (item, index) => ReactNode` (required), `itemHeight: number \| (index) => number` (required), `height?: number \| string` (default `400`), `overscan?: number` (default `5`), `keyExtractor?: (item, index) => string | number`, `empty?: ReactNode`, `onScroll?: (scrollTop) => void`.

Supports fixed and variable row heights. A variable `itemHeight` function returns the actual row height. Keep the function stable while the heights are unchanged. Supply a stable `keyExtractor` when rows can move. A focused row stays mounted until focus leaves the rows, including when it returns to the scroll container.

Use `onRangeChange` to receive the inclusive, zero-based range of visible records and request another page near the end. Overscan and request footers are excluded. Use `loading` with `loadingContent` or pass error and retry content through `error`.

### `Countdown`, `Timer`, `SimpleCountdown`, `PomodoroTimer`

`Countdown`: `targetDate: Date`, `onComplete`, `showDays`, `showHours`, `showMinutes`, `showSeconds` (default all `true`), `labels: { days, hours, minutes, seconds }`, `size` (`'sm' | 'md' | 'lg'`), `variant` (`'default' | 'compact' | 'cards'`).

`Timer`: `initialSeconds` (default `0`), `autoStart`, `countDown`, `onComplete`, `onTick`, `showControls` (default `true`), `size`.

`SimpleCountdown`: `seconds`, `onComplete`, `autoStart` (default `true`).

`PomodoroTimer`: pass `workMinutes`, `breakMinutes`, `longBreakMinutes` and `sessionsBeforeLongBreak` to configure the cycle. `onSessionComplete` receives the phase that ended.

Use a stable Date from the application for a deadline. Use the same target while switching display formats. With days hidden, hours include complete days. Missing fields in a partial `labels` object keep their defaults. Each timer accepts a descriptive `aria-label`. Keep ticking time out of live regions and announce important milestones with `onComplete` or `onSessionComplete`.

## Hooks

### Theme
- `useForge()`: returns the full theme context (see [theming.md](theming.md))

### Responsive
- `useIsMobile()`, `useIsTablet()`, `useIsDesktop()`: boolean
- `useBreakpoint()`: current `Breakpoint` key
- `useWindowSize()`: `{ width, height }`
- `useMediaQuery(query)`: boolean
- `useResponsiveValue(values)`: resolves a `ResponsiveValue` to a scalar
- `useResponsiveOverride()`, `ResponsiveOverrideProvider`: override viewport for previews

### Forms / data
- `useStepper()`: inside a `Stepper`, exposes navigation
- `useContextMenu()`: open a context menu imperatively
- `useNotification()`: notification feedback API; use the documented Base UI or Sonner toast manager for toasts
- `useTour(key)`: onboarding tour state
- `useCookieConsent(storageKey?)`: read, revisit or reset saved cookie choices
- `useAssistant(config)`: query an assistant with application context
- `useNavigation()`: shared navigation state

### Interaction
- `useDraggableScroll()`: returns `{ containerRef, isDragging, handlers }` for drag-to-scroll containers
- `useKeyboardShortcut(keys, handler, options?)`: register a shortcut. Keys like `'Mod+K'` (Cmd on mac, Ctrl elsewhere), `'Escape'`, `'Ctrl+Shift+P'`, or array for multiple. Options: `enabled`, `ignoreInput`.

### Utilities
- `useDebounce(value, delay)`: debounced value
- `useThrottle(value, interval)`: throttled value
- `useLocalStorage(key, initial)` / `useSessionStorage(key, initial)`: `[value, set, remove]`, synced across tabs
- `useClickOutside(ref, handler)`: handler fires on clicks outside `ref.current`
- `usePrevious(value)`: previous-render value

### Motion
- `useReducedMotion()`: boolean
- Plus all hooks documented in [motion.md](motion.md)

## Constants and utilities

Import from `'wss3-forge'`:

- Design tokens: `SHADOWS`, `Z_INDEX`, `COLORS`, `AVATAR_COLORS`, `STATUS_COLORS`, `CHART_COLORS`, `SYNTAX_COLORS`, `PRESET_COLORS`, `PROJECT_COLORS`, `COUNTRIES`
- Spacing: `SPACING`, `SPACING_SEMANTIC`, `resolveSpacing(value)`
- Breakpoints: `BREAKPOINTS`
- Motion: `DURATIONS`, `EASINGS`, `SPRINGS`, `MOTION_SCALES`, `resolveDuration`, `resolveEasing`, `resolveSpring`, `spring`, `springPreset`, `springMulti`, `dampedLerp`, `lerp`, `clamp`, `phase`
- Typing: `ButtonSize`, `ButtonVariant`, `BadgeVariant`, `Breakpoint`, `ResponsiveValue`, `SpacingKey`, `SpacingSemantic`, `SpacingValue`, `ZIndexKey`, `ColorKey`, `StatusColor`, `ShadowSize`, `ShadowHardness`, `ForgeTheme`, `ThemeMode`, `Size`, `Status`, `Priority`, `ProjectColor`, `ThemeColor`
- Types for records: `NavItem`, `NavSection`, `NavbarItem`, `BreadcrumbItem`, `StepItem`, `TimelineItem`, `ActivityItem`, `FooterLink`, `FooterSection`, `TOCItem`, `TableColumn`, `TableProps`, `TableFilter`, `ComboboxOption`, `CascaderOption`, `CalendarEvent`, `ToolbarItem`, `SortableItem`, `ChatMessage`, `Country`, `UploadedFile`, `TourStep`, `DropdownItem`, `DropdownCategory`, `GalleryImage`, `TreeNode`, `MentionUser`, `MentionData`, `DescriptionItem`, `NotificationData`, `NotificationType`, `FormRule`, `SearchResult`

## Where to go next

- Design tokens in CSS var form: [tokens.md](tokens.md)
- Theming and `ForgeProvider`: [theming.md](theming.md)
- Motion library: [motion.md](motion.md)
- Composition patterns: [patterns.md](patterns.md)
- Hard rules and design rationale: [design.md](design.md)

Use `navigationMenuTriggerStyle({ className })` on Base UI or Radix navigation links. Use `tabsListVariants({ variant, className })` for a custom tab list. Both helpers accept conditional class objects and arrays, and support the `class` alias.
