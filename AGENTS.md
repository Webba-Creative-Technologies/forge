# AGENTS.md

Hard rules for AI code generation with Forge. Read this before writing any code.

## Rule 1: Forge first, always

Before writing or reviewing UI, read the [required anti-pattern checklist](skills/forge/anti-patterns.md#before-writing-ui). Reuse an existing Forge primitive or registry block when it fits the task.

Verify exact export names, props, and variants with `npx wss3-forge api Dialog` or [api-reference.json](skills/forge/api-reference.json). Verify exact block IDs and props with `npx wss3-forge api rename-dialog` or [block-reference.json](skills/forge/block-reference.json). The installed declarations and block source cover additional details. Use `npx wss3-forge view rename-dialog --json` for file and dependency metadata.

Give every dialog or sheet a single visible dismiss control. Use standard `<Card>` for forms and content, or `<Card size="sm">` for dense summaries. Check that the fill differs from the immediate backdrop. Give controls room for their content and tables room for their columns. Use at most one primary action per independent task. Use secondary for other visible actions such as saving a draft, previewing or cancelling. Reserve ghost for contextual tools such as an overflow menu, and outline for a transparent control that needs a visible edge. Use a crisp neutral fill for selected tabs. Reserve the accent for emphasis.

Treat a right-side editor panel as an inspector. Put its actions in a fixed footer, with at most one action per row and the single primary action last. Give each property section a short, descriptive heading. Separate modes, presets, and properties with Forge Divider and a clear vertical gap. Give each field a clear label and consistent width. Let the preview occupy the remaining workspace. Do not scatter buttons in a page header or add redundant Preview and Controls titles above the two panes. Use Forge Select for application and editor dropdowns. Do not use a native HTML select or Forge NativeSelect there; reserve NativeSelect for a guide specifically demonstrating that component or an explicitly requested native control.

Do not build: modals, drawers, tooltips, popovers, dropdowns, date pickers, time pickers, toasts, notifications, tables, tabs, accordions, steppers, breadcrumbs, avatars, badges, alerts, toolbars, sidebars, navbars, footers, skeletons, spinners, carousels, image galleries, video players, audio players, command palettes, color pickers, sliders, tag inputs, OTP inputs, phone inputs, password inputs, mention inputs, tree views, sortable lists, calendars, timelines, charts, or cookie banners. Forge provides all of these.

## Rule 2: Public package entries

Use `wss3-forge` by default. When the project uses an optional primitive backend for the component, use its documented [public entry](skills/forge/primitive-backends.md) and keep the interactive parts on that entry. Internal file paths are private.

```tsx
// Correct
import { Button, Card } from 'wss3-forge'
import { Toaster, toast } from 'wss3-forge/sonner'

// Wrong
import { Button } from 'wss3-forge/components/Button'
```

## Rule 3: ForgeProvider is required

Wrap the app in `ForgeProvider` at the root and reuse that provider for ordinary screens. Use a scoped provider only for an intentional theme boundary, such as a self-contained theme preview.

```tsx
import { ForgeProvider } from 'wss3-forge'

<ForgeProvider mode="dark">
  <App />
</ForgeProvider>
```

## Rule 4: Icons from Fluent UI 2 only

Icons come from `@fluentui/react-icons`. No `react-icons`, no `lucide-react`, no `heroicons`, no inline SVG when a Fluent equivalent exists.

Naming convention: `{Name}{Size}{Style}` where size is `12 | 16 | 20 | 24 | 28 | 32 | 48` and style is `Regular | Filled`.

```tsx
import { ArrowRight20Regular, Heart24Filled } from '@fluentui/react-icons'
```

No text arrows (`->`, `=>`, `→`). Use `ArrowRight{Size}Regular`.

## Rule 5: Colors via CSS variables

Use `var(--...)` for every color. Never hardcode hex values, RGB, HSL, or any color name.

```tsx
// Correct
<div style={{ color: 'var(--text-primary)', background: 'var(--bg-secondary)' }} />

// Wrong
<div style={{ color: '#fff', background: '#181818' }} />
```

Full variable list is in `skills/forge/tokens.md`.

## Rule 6: Spacing via props or CSS variables

Use gap/padding props on layout primitives (`VStack`, `HStack`, `Grid`, `Card`) or `var(--spacing-*)` vars. Never hardcode `px` or `rem` for spacing when a semantic key exists.

```tsx
// Correct
<VStack gap="md">...</VStack>
<Card padding="lg">...</Card>

// Wrong
<div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>...</div>
<div style={{ padding: 24 }}>...</div>
```

## Rule 7: Layout via Forge primitives

Use `VStack`, `HStack`, `Grid`, `Container`, `Stack`, `Flex`, `Box`, `Center`, `Spacer`, `AspectRatio`. Do not write flex or grid by hand.

```tsx
// Correct
<HStack gap="sm" align="center" justify="between">
  <Text>Left</Text>
  <Button>Right</Button>
</HStack>

// Wrong
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
  <span>Left</span>
  <button>Right</button>
</div>
```

## Rule 8: Responsive via hooks and props

Use `useIsMobile()`, `useIsTablet()`, `useIsDesktop()`, `useBreakpoint()`, or the responsive object form on props like `columns={{ xs: 1, md: 3 }}`. Never write `@media` queries. Never read `window.innerWidth` directly.

## Rule 9: Typography via components

Use `Heading` with a semantic `level`. Use `Text` with a `size` prop. Do not style `<h1>`, `<h2>`, or `<span>` manually.

```tsx
// Correct
<Heading level={2}>Section</Heading>
<Text size="sm" color="muted">Help text</Text>

// Wrong
<h2 style={{ fontSize: 24, fontWeight: 600 }}>Section</h2>
<span style={{ fontSize: 12, color: '#999' }}>Help text</span>
```

## Rule 10: Inputs via controlled components

Use `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `Radio`, `Slider`, `DatePicker`, `TimePicker`, `Combobox`, `FileUpload`, `InputOTP`, `PhoneInput`, `PasswordInput`, `TagInput`, `MentionInput`, `Rating`. Never write raw `<input>`, `<textarea>`, or `<select>` except inside a Forge component's implementation.

Input `onChange` gives the value directly, not an event:

```tsx
// Correct
<Input value={email} onChange={setEmail} />

// Wrong
<Input value={email} onChange={(e) => setEmail(e.target.value)} />
```

## Rule 11: Overlays via Forge

- Dialogs: `Dialog`, `AlertDialog`
- Sliding panels: `Sheet` (including `SheetContent side="bottom"`), `Drawer`
- Dropdowns: `DropdownMenu`, `Select`, `ContextMenu`
- Hover content: `Popover`, `HoverCard`, `Tooltip`, `InfoTooltip`
- Onboarding: `Tour`
- Command palette: `Command` and `CommandDialog`
- Notifications: `Toaster` and `toast` from the Sonner entry for transient feedback; `useNotification()` for persistent feedback

Never build custom overlays. Never wrap `Sidebar` in `Sheet`. Use `Sidebar mode="drawer"` for mobile nav.

Give each dialog or sheet exactly one visible dismissal control. In Dialog, keep the default header close or place `DialogClose` in `DialogFooter`. A configured Sheet accepts `dismissAction="header"` for the cross, `dismissAction="footer"` for a built-in secondary action, or `dismissAction="none"` when the caller supplies the only dismiss control. In a compound Sheet, place one `SheetClose` in the footer or use the default header close. Keep Escape and backdrop dismissal available when appropriate for the task.

Keep the action footer below the scrolling body, with actions aligned to the right in left-to-right layouts.

## Rule 12: No em-dashes

No em dash anywhere. Use a period, a comma, a colon, parentheses, or a line break. This applies to every string: UI copy, docs, commit messages, comments, and log messages.

## Rule 13: No emojis

No emojis in UI, logs, or copy. Use Fluent icons for any glyph needs. This keeps the visual language consistent and accessible.

## Rule 14: No decorative fills behind icons

Icons are rendered with `currentColor` on a transparent background. Do not wrap icons in colored circles or squares just for decoration. Colored containers around icons are reserved for real status patterns (`StatusBadge`, `Avatar` status dot). When you need an icon in a card header, place it next to the title, not inside a tinted square.

## Rule 15: Never skip semantic meaning for style

Use `variant="success"`, `variant="error"`, `variant="warning"`, `variant="info"` to convey state. Do not pick a color to imply state and then mislabel it with `variant="default"`. The variant names drive the color, the icon, and the aria-label.

## Rule 16: Respect motion preferences

Motion components read `useReducedMotion()` and fall back to instant transitions when the user requests reduced motion. Do not bypass this with raw CSS `transition` in components.

## Rule 17: No custom CSS classes for design-system concerns

No inline styles for font size, weight, color, radius, shadow, spacing, padding, or transition. Those are all owned by Forge props or CSS variables. Inline styles are acceptable only for one-off positional overrides that no prop covers.

## Rule 18: No backward-compat dead code

When refactoring, remove the old code. Do not leave a `// legacy` alias next to the new export unless the old name is still used elsewhere in the codebase. Forge already keeps legacy z-index aliases for external consumers. Inside the repo, use the new names.

## Files to read for details

- Component selection guide: `skills/forge/components.md`
- Installed API and recipe props: `skills/forge/api-reference.json` and `skills/forge/block-reference.json`
- CSS variables and tokens: `skills/forge/tokens.md`
- ForgeProvider and theming: `skills/forge/theming.md`
- Motion library: `skills/forge/motion.md`
- Common compositions: `skills/forge/patterns.md`
- Design rationale: `DESIGN.md`
