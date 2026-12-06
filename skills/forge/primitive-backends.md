# Choosing a primitive backend

For independent pressed buttons use `Toggle`. For grouped formatting use `ToggleGroup` with named `ToggleGroupItem` children. Forge and Radix use `type="multiple"` with an array or `type="single"` with a string. Base UI uses arrays and the `multiple` flag. React Aria uses `selectionMode`, `selectedKeys` and item `id`. Forge also supports the data-driven `items` API with an array of IDs for either selection mode. Give icon-only items accessible names and use Fluent glyphs with neutral pressed fills.

Import the default Forge components from `wss3-forge`. For a project that already uses a primitive library, select its Forge entry and install the corresponding peer. Keep the parts of a single interactive widget on the same entry so they share a state and focus context. All entries use the same `ForgeProvider` and `wss3-forge/styles` stylesheet.

| Entry | Install alongside Forge | Accordion state | Alert Dialog state |
| --- | --- | --- | --- |
| `wss3-forge/base-ui` | `npm install @base-ui/react` | `value` is an array of item values. `onValueChange` receives the array and event details. Set `multiple` to open several. | `open`, `defaultOpen`, `onOpenChange`. The content accepts `initialFocus` and `portalProps`. |
| `wss3-forge/radix` | `npm install radix-ui` | `type="single"` uses a string and supports `collapsible`. `type="multiple"` uses an array. | `open`, `defaultOpen`, `onOpenChange`. The content accepts `onOpenAutoFocus` and `portalProps`. |
| `wss3-forge/react-aria` | `npm install react-aria-components` | `expandedKeys` and `defaultExpandedKeys` identify items by `id`. `onExpandedChange` receives a set. Set `allowsMultipleExpanded` for multiple selection. | `isOpen`, `defaultOpen`, `onOpenChange`. Pass overlay options in `overlayProps` and modal options in `modalProps`. Actions accept `onPress`. |

Use `Accordion > AccordionItem > AccordionHeader > AccordionTrigger` with `AccordionContent` immediately after the header. For a Base UI or Radix alert dialog, put the trigger and content inside the root. For React Aria, put a Button and the AlertDialog surface inside AlertDialogTrigger. Content places itself in a portal. Put the title and description in AlertDialogHeader and the cancel and confirmation actions in AlertDialogFooter.

Base UI and Radix provide the Avatar image loading primitives. Base UI supports `AvatarImage.keepMounted` and `AvatarFallback.delay`. Radix exposes `AvatarImage.onLoadingStatusChange` and `AvatarFallback.delayMs`. The React Aria entry uses Forge's HTML Avatar with an image and fallback. Inline Alert uses Forge's semantic HTML parts in all three entries. Radix AspectRatio supports `asChild`; the other two entries use Forge's native aspect-ratio frame.

The Base UI and Radix calendars accept React DayPicker props. The React Aria entry exports `Calendar` and `RangeCalendar` with date values from `@internationalized/date`. A React Aria breadcrumb uses collection items, `onAction` and a current item derived from collection order.

For the Radix combobox entry, install `@base-ui/react` and import its parts from `wss3-forge/radix/combobox`. This control uses Base UI's combobox engine. Inspect it with `npx wss3-forge api Combobox --backend radix/combobox`. The other entries expose `Combobox` directly. A React Aria empty-state fallback belongs in `ComboboxList.renderEmptyState`, and its selected items appear in `ComboboxChipList`.

For a date picker, compose the backend's Calendar and Popover. Base UI and Radix use `Popover` as the root and `PopoverContent` as the panel. React Aria uses `PopoverTrigger` around a button and a `Popover`, with a named `PopoverDialog` inside. Use `RangeCalendar` for a React Aria date range.

For command search, Base UI and Radix use cmdk options such as `keywords` and `onSelect`. React Aria uses an Autocomplete and Menu with `id`, `onAction` and `renderEmptyState`. Each entry's `CommandDialog` uses that backend's dialog with Forge visibility and dismissal options.

On Base UI, pass `modal`, `actionsRef` and `onOpenChangeComplete` directly to CommandDialog. Its `onOpenChange(open, details)` callback can veto a close with `details.cancel()`. React Aria accepts overlay options such as `isKeyboardDismissDisabled` directly and uses `dialogProps` for the semantic dialog.

For a context menu, Base UI and Radix use `ContextMenu` around the target trigger and `ContextMenuContent`. React Aria uses `ContextMenuTrigger` around a button and `ContextMenu`. Its group or menu owns `selectionMode` and `selectedKeys`. Base UI and Radix expose individual checkbox items and radio groups.

Base UI can also connect a detached `Menu.Trigger` to Forge `ContextMenu` with a shared `Menu.createHandle()`. Render a Forge `Button` through the trigger's `render` prop. Give the trigger a stable ID and a payload. The root's children callback receives the payload, while `triggerId` and `defaultTriggerId` select the associated trigger for controlled and initially open menus.

List a backend's actual exports with `npx wss3-forge api --backend radix`. Inspect a specific contract with `npx wss3-forge api Accordion --backend radix --json`. The result includes each callable signature, the props for each discriminated form, and its inherited React attributes. Replace `radix` with `base-ui`, `react-aria`, or `recharts` to inspect those entries. The generated files under `primitive-api/` ship with the skill for offline use. The root API directory describes the default Forge entry.

[Base UI Accordion](https://base-ui.com/react/components/accordion) · [Radix Accordion](https://www.radix-ui.com/primitives/docs/components/accordion) · [React Aria DisclosureGroup](https://react-aria.adobe.com/DisclosureGroup)
