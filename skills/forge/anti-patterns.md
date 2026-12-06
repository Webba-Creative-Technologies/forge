# Anti-patterns

## Before writing UI

- **Verify the installed API.** Look up an exact export or block ID with `npx wss3-forge api Dialog` or `npx wss3-forge api rename-dialog`. Read [api-reference.json](api-reference.json) and [block-reference.json](block-reference.json) when working without a terminal. Use `npx wss3-forge view rename-dialog --json` for registry files and dependencies. Read the installed types or source for anything the reference omits.
- **Give the overlay one visible dismissal control.** A `DialogClose` in the footer replaces the default header close. The configured `Sheet` offers `dismissAction="header"` for the close icon, `"footer"` for a secondary button, or `"none"` when your code provides the sole control. With compound `Sheet`, use one `SheetClose` in the footer or the default header close. In configured footer mode, set `dismissLabel` when the task calls for a label such as Cancel. The AlertDialog confirmation preset supplies its own Cancel action. Place the footer below the body with actions aligned to the right in left-to-right layouts. Check keyboard dismissal and focus restoration.
- **Give each card a distinct fill.** Check against the immediate backdrop in both themes, including nested cards and tinted sections. Use modest radii from the theme and a plain layout stack for grouping without a surface.
- **Size by the content.** Let segmented controls and compact actions fit their labels and keep them within the container. Bound forms and portrait QR cards at a readable width. Give tables and data comparisons enough room, and verify how every layout reflows with long labels at narrow widths.
- **Keep a clear action hierarchy and restrained accent.** Use at most one primary action per independent task. Make supporting actions such as Preview, Save draft and Cancel secondary. A row of peers may use secondary throughout. Reserve ghost for contextual tools such as overflow and outline for transparent controls that need a visible edge. Preserve white labels on solid violet primary actions in the default theme. Use a crisp neutral fill for selected tabs with no glow. Keep routine hover, selections, and panel surfaces neutral, and use semantic colors for meaningful states.
- **Show only what helps the user act.** Remove filler badges, repeated headings, ornamental glows, and empty icon tiles. Verify that every visible action reaches its intended outcome, including feedback and recovery when the operation fails.
- **Give sidebar utilities one clear task.** A prominent create action and a search field should not be stacked together in the header. In a sections-based Sidebar with a primary create action, set `showSearch={false}` because its default can derive search from navigation items. Put search near the content when people need it there.
- **Keep the sidebar surface flush with its shell.** Do not wrap a sections-based Sidebar in a padded or rounded frame that leaves gutters around its collapsed icon rail. When the header has a team selector, control `collapsed` from an adjacent button and set `showCollapseControl={false}` on the Sidebar.
- **Use badges for meaning.** Reserve them for status, priority, count or a category that needs quick recognition. Render ordinary table values as text. Size editable table fields to the values they hold rather than stretching numeric controls across a wide cell.

## Generated interface review

Review the user's task, the rendered page, and the result of each action. An interface can resemble other generated examples and still meet a real need. Evaluate visual defaults in context. Research on generated interfaces found recurring visual and layout similarities and gaps between promised and implemented behavior. These findings describe the tools and tasks studied. [Design Theater](https://arxiv.org/abs/2607.22928), [Anthropic's frontend design notes](https://claude.com/resources/articles/improving-frontend-design-through-skills).

| Check | Forge correction |
| --- | --- |
| A label promises a stock pattern such as “share”, but the code builds its own dialog, copy button, menu, or QR rendering. | Search installed components and recipes by outcome. Reuse public Forge behavior, then adapt only product content and state. |
| An implementation resembles the guide but uses a prop from a different import path. | Resolve the exact backend API and run the project's type check. Test a controlled change and the initial state independently. |
| Page CSS targets internal slots to recolor controls, suppress focus, or change overlay positioning. | Restore the public variant, size, state and theme API. Put any essential product-specific styling on a wrapper or documented extension point, then verify every interactive state. |
| A hero, a three-card feature row, or a bento grid appears before the content people came for. | Choose the structure from the task. Use `PageSection` and `Heading` for an editorial sequence, `Table` for comparing records, and `VStack` for a focused flow. |
| Every control is the same width, including a QR interaction or a small segmented selector. | Give each control its documented size. Let a portrait flow keep its own proportions. Stretch rows and tables when their content benefits from the available width. |
| Every heading uses a display font or every description repeats the heading. | Use the app's type scale and reserve display typography for a meaningful page-level title. Use supporting text for information someone needs to act. |
| A menu opens under the next section or clips inside a scrolling table. | Use the appropriate Forge overlay and its documented portal and placement controls. Open the last row's menu and test keyboard, pointer, and narrow-screen placement. |
| Every heading gets a badge, feature number, tinted icon tile, or eyebrow. | Keep labels that convey state or aid navigation. Use `Badge` for a real state or category. Use the heading itself to identify each section. |
| Equal-weight tiles, nested card shells, or repeated section gaps flatten hierarchy. | Group content with nested stacks and related gaps. Add a `Card` where the surface communicates a distinct unit of content. |
| Glass, a mesh gradient, a glow, and animated decoration all compete for the same attention. | Start with theme surfaces and `Button variant="primary"`. Give each retained effect a purpose and verify it on small screens and with reduced motion. |
| A preview uses filler text, fake metrics, generic avatars, fake customer logos, or imagery that depicts a feature the product lacks. | Use approved product assets and representative content. Mark demo values as examples and verify claims before publishing. Write purposeful image alternatives and leave decorative images unnamed. [WAI images tutorial](https://www.w3.org/WAI/tutorials/images/). |
| Actions say “Explore”, “Learn more”, or “Get started” without identifying the destination or result. | Label controls by their task. Use `Link href` for navigation and `Button` for actions. Give repeated and icon-only controls a meaningful name in context. [GOV.UK button guidance](https://design-system.service.gov.uk/components/button/). |
| Underlined labels compete across cards, page actions and navigation. | Reserve underlines for links embedded in prose or where surrounding context needs the extra affordance. Use a clickable `Card`, a navigation item, or a secondary action with a visible keyboard focus state for standalone controls. |
| A clickable card keeps the default cursor across its surface. | Use a pointer cursor for the entire card link or action. Keep passive cards on the default cursor and retain visible keyboard focus for clickable cards. |
| A conversation preview puts the messages in a left column and the reply composer in a right column. | Put the composer below the message list in a vertical stack. Use horizontal rows within the conversation only when adjacent controls or content form one unit, such as the avatar and author information. |
| A human-facing Usage section presents a long uninterrupted block of guidance. | Add subheadings for the reader’s decisions and tasks. Put each detail under a heading that describes its purpose. |
| Visible help reads like instructions written for a model. | Write short paragraphs for readers that explain when a pattern fits and what to consider. Keep model-facing usage instructions in the Markdown reference. |
| A static screenshot shows actions and filters that never complete a task. | Click through the actual flow, trigger an error, retry, and verify the resulting state. Show a truthful unavailable state when a dependency is missing. [WebGen-Bench](https://arxiv.org/abs/2505.03733). |
| A wizard changes the highlighted number while showing the same form, or lets people jump past required inputs. | Render the active task with `StepContent`. Use `linear` for required sequences and gate the forward action on the current step’s validity. Retain the entered data when someone returns to edit it, and give the final action an observable result. [Material UI Stepper](https://mui.com/material-ui/react-stepper/). |
| A settings switch changes its label from “Enable alerts” to “Disable alerts” as it toggles. | Give the setting a stable name such as “Comment alerts”. Let the switch communicate its on/off state. Associate any explanation with the control and check that clicking the label or pressing Space toggles it once. [WAI switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/). |
| The page only designs the populated state. | Plan loading, first use, no matches, service error, and permission states where relevant. Use a shape-matched `Skeleton`, an `Empty` with a sensible next action, or a persistent `Alert variant="error"` for service errors. [Carbon empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states). |
| A fake countdown, hidden fee, or mismatched button hierarchy steers a decision. | Show the actual terms and total cost. Give equivalent choices similar prominence and test cancellation and refusal flows. [FTC staff report on dark patterns](https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf). |
| Placeholder text, generic `aria-label` values, or color carry the entire meaning. | Associate visible labels with controls and verify computed accessible names. Pair state colors with text and check contrast in both themes. [Semantic accessibility study](https://doi.org/10.1145/3772363.3799364), [WCAG 2.2](https://www.w3.org/TR/WCAG22/). |
| A tooltip, a draggable tile, or a hover row hides the only way to act. | Put a named `Button` or `Link` in the normal focus order. Provide an alternative to drag and verify keyboard and touch independently. [WCAG 2.2](https://www.w3.org/TR/WCAG22/). |
| The mobile screenshot uses narrow desktop columns, tiny text, clipped actions, or overlapping sticky UI. | Reflow with responsive `Grid` columns and test long labels, zoom, overflow, touch targets, and focus at narrow widths. [WebCompat study](https://arxiv.org/abs/2608.12518), [WAI reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). |
| Reveal animations, sticky overlays, or loading skeletons obscure the result or shift a nearby target. | Keep reading and interaction available with reduced motion. Match skeleton dimensions to the loaded content and test the production route on a slow device. [WAI focus guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum), [Web Vitals](https://web.dev/articles/vitals). |

### Verify the implementation

- Walk the primary flow from its entry point and test a failure branch. Confirm each outcome from the rendered result, saved data, or navigation.
- Inspect both themes with realistic content, including long labels, empty data, and multiple statuses.
- Use keyboard, touch, reduced motion, and zoom. Inspect the accessibility tree and test representative interactions with a screen reader. Automated checks complement manual review. [WAI evaluation tools](https://www.w3.org/WAI/test-evaluate/tools/selecting/).

## Layout

- WRONG `<div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>`
- RIGHT `<VStack gap="md">`

- WRONG `<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>`
- RIGHT `<HStack gap="sm" align="center">`

- WRONG `<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>`
- RIGHT `<Grid columns={2}>`

- WRONG `<div style={{ maxWidth: 1024, margin: '0 auto', padding: '0 1.5rem' }}>`
- RIGHT `<Container maxWidth="lg">`

- WRONG `<section style={{ padding: 'clamp(56px, 9vh, 96px) 0' }}><Container>...</Container></section>` (every marketing section re-implementing the same chrome)
- RIGHT `<PageSection size="md">...</PageSection>` (handles padding scale, container, optional tone)

- WRONG adding a permanent accent outline from `onFocus` or `:focus-within` to a clicked field, button, or group.
- RIGHT use the Forge primitive’s keyboard focus treatment. Tab into the control and through its children, then click it to verify that the ring follows keyboard navigation. Keep the caret and selected value visible.

- WRONG hand-rolling a tier card with a Card + custom hex border + manual "Most popular" badge
- RIGHT `<PricingCard tier="Pro" price="$24" features={[...]} cta={{ label: 'Start' }} featured />`

- WRONG `useEffect` + `setInterval` + `setState` to tween a number for a stat
- RIGHT `<Counter value={1247832} format={n => fmtUSD(n, 0)} />` or `useCountUp(value)` if you need the live number directly

- WRONG `<Marquee>` over a colored hero where logos hard-crop at the visible edges
- RIGHT `<Marquee fadeEdges={120}>` so the strip dissolves into the bg via CSS mask

- WRONG `<div style={{ display: 'flex', flex: 1 }}><div /><div /></div>` for "push to edges"
- RIGHT `<HStack justify="between">` or `<HStack><Box /><Spacer /><Box /></HStack>`

- WRONG `[A][spacer flex:1][B][spacer flex:1][C]` to center B between A and C (only centers B between A's right edge and C's left edge, drifts as soon as A and C have different widths)
- RIGHT `display: grid; gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)'` with A in column 1 (`justifySelf: start`), B in column 2, C in column 3 (`justifySelf: end`). The two `1fr` tracks are equal by definition, so B is truly viewport-centered regardless of A and C content widths. It's what `Navbar` uses internally when `itemsAlignment="center"` and when `layout="search"`.

- WRONG hand-rolling a "SearchNavbar": `<Navbar leftContent={<Logo />} centerContent={<Input className="w-96" />} rightContent={<Button>Sign in</Button>} />` plus custom focus styles and a manual onSubmit wrapper
- RIGHT `<Navbar layout="search" logo={<Logo />} searchInline={{ value, onChange, onSubmit }} actions={<Button>Sign in</Button>} />`. Forge ships the inline input, the focus ring, the Enter-to-submit, and the mobile fallback. Re-implementing it loses the viewport-centering grid, the search icon prefix, and keyboard focus feedback.

- WRONG custom CSS / className overrides to change Navbar hover into an underline or "minimal" style (e.g. `nav .item:hover { background: none; border-bottom: 2px solid var(--brand) }`)
- RIGHT `<Navbar hoverEffect="underline" />` (or `"highlight"`, `"none"`). Same for the active state. Forge keeps the hover family and the active family aligned, so an underline-on-hover navbar also gets an underline-on-active item without extra work.

- WRONG custom CSS on Sidebar items to add a left bar, dot, or hover lift (e.g. `.sidebar-item:hover { box-shadow: inset 3px 0 var(--brand) }`)
- RIGHT `<Sidebar sections={sections} hoverEffect="border-left" />` (or `"dot"`, `"highlight"`, `"none"`). The hover family and active family stay in sync; `"dot"` even reserves the extra left padding for you.

- WRONG cramming 20 sections into a sidebar by manually shrinking padding via inline styles or className overrides (`<NavItem className="py-1 text-xs" />`)
- RIGHT `<Sidebar sections={sections} density="compact" />`. Forge tightens the right tokens (padding, gap, icon size) without touching fontSize on the wrong axis. Combine with `hoverEffect="border-left"` for a dense product nav with a sharp active anchor.

## Spacing

- WRONG `style={{ padding: '16px 24px' }}`
- RIGHT `padding="md"` or `style={{ padding: 'var(--spacing-md) var(--spacing-lg)' }}`

- WRONG `style={{ marginTop: 20 }}` between children
- RIGHT structure via `<VStack gap="lg">` so the parent controls rhythm

- WRONG random pixel values (`13`, `17`, `23`)
- RIGHT use the semantic spacing scale. Its default values at a 16px root are `xs=4`, `sm=8`, `md=16`, `lg=24`, `xl=32`, `2xl=48`, `3xl=64`, `4xl=96`. Check component-specific padding in the reference.

- WRONG `<VStack gap="md"><Heading level={1}>X</Heading><Text>subtitle</Text></VStack>` (gap too large for a tight title pair)
- RIGHT `<VStack gap="sm">` for the hero h1 + subtitle pair, `gap="xs"` for label + value pairs

- WRONG putting a `Tabs` / `Pills` / `Pills mode="track"` directly inside the same `VStack gap="2xl"` (or `xl`) that separates sections, so the page heading and the nav control sit ~48px apart with a big void of empty space between them. A nav control under a heading is a tight pair, not a section break.
- RIGHT wrap the page heading and the tab bar in an inner `VStack`. Use the larger outer gap between the tab bar and the panel content.
  ```tsx
  <VStack gap="2xl">
    <VStack gap="lg">                    // tight pair: title + nav
      <Heading level={1}>Settings</Heading>
      <Tabs value={tab} onValueChange={setTab}><TabsList aria-label="Settings">{TABS.map(item => <TabsTrigger key={item.id} value={item.id}>{item.label}</TabsTrigger>)}</TabsList></Tabs>
    </VStack>
    <SectionContent />                   // section break after the nav
  </VStack>
  ```
  Same rule applies to `Pills` (filter row under a list heading), `Pills mode="track"` and `Breadcrumbs`. Heading + filter / nav / breadcrumb is one block.

- WRONG `<VStack gap="lg"><Heading/>...<Divider/>...<List/></VStack>` (gap too large around a Divider; ~50px of empty space)
- RIGHT `<VStack gap="md">` around the Divider, the Divider already separates visually

- WRONG explicitly passing `spacing="md"` (or letting an old version of Forge set it) on a Divider that sits inside a Stack. Result: the parent gap stacks with the Divider's own margin, ~50px of dead space around a 1px line.
- RIGHT just write `<Divider />`. Modern Forge makes the Divider context-aware: inside a `VStack` / `HStack` / `Stack` the spacing default is `'none'` so the parent gap is the only source of rhythm. Outside any Stack the default stays `'md'` for standalone usage. You only pass `spacing` explicitly to override (e.g. `spacing="lg"` for a roomy section break).

- WRONG nesting big gaps inside a Card that already has generous `padding="lg"` (the contents float instead of feeling cohesive)
- RIGHT `padding="lg"` on the Card + `gap="md"` between blocks inside it

## Grouping

- WRONG flat children with uniform gap, no visual schema:
  ```
  <VStack gap="md">
    <Text>Label</Text>
    <Heading>{value}</Heading>
    <Button>Buy</Button>
    {error && <p>{error}</p>}
    <Text>Secured by Stripe</Text>
  </VStack>
  ```
- RIGHT sub-stacks for related siblings, tighter gap inside groups than between groups:
  ```
  <VStack gap="md">
    <VStack gap="xs">                       {/* caption + value */}
      <Text>Label</Text>
      <Heading>{value}</Heading>
    </VStack>
    <VStack gap="xs">                       {/* action + its error + caption */}
      <Button>Buy</Button>
      {error && <p>{error}</p>}
      <Text size="xs">Secured by Stripe</Text>
    </VStack>
  </VStack>
  ```

- WRONG three "major sections" of a page treated as three flat siblings at the same gap:
  ```
  <VStack gap="3xl">
    <Hero />
    <ArtifactCard />
    <Actions />
  </VStack>
  ```
  (Action buttons read as detached from the artifact they act on; the hero is no further from the artifact than the actions are.)
- RIGHT cluster the artifact and its actions together, separated from the hero:
  ```
  <VStack gap="3xl">                {/* hero vs everything else */}
    <Hero />
    <VStack gap="lg">               {/* artifact + actions form a cluster */}
      <ArtifactCard />
      <Actions />
    </VStack>
  </VStack>
  ```

- WRONG using the same gap at two consecutive nesting levels (the inner `gap="md"` and the outer `gap="md"` flatten the hierarchy):
  ```
  <VStack gap="md">
    <VStack gap="md"><Heading/><Text/></VStack>
    <VStack gap="md"><Button/><Text/></VStack>
  </VStack>
  ```
- RIGHT each nesting level steps down one or two notches on the scale (`md` outside, `xs` inside):
  ```
  <VStack gap="md">
    <VStack gap="xs"><Heading/><Text/></VStack>
    <VStack gap="xs"><Button/><Text/></VStack>
  </VStack>
  ```

- WRONG primary action and its error/trust caption as separate top-level siblings of unrelated content (the error and the caption become visual orphans)
- RIGHT primary action + immediately-related caption/error in one tight `VStack gap="xs"`, secondary action as its own block

- WRONG a Card whose body is just `<>{a}{b}{c}{d}{e}</>`
- RIGHT outer `<VStack gap="md">` for the schema, inner sub-stacks for each role (header, body, actions, footer)

## Surfaces

Forge is a filled-first system. Cards lean on a surface ladder of grey shades, not on borders.

- WRONG applying blur and transparency to every card, making text contrast depend on whatever scrolls underneath it.
- RIGHT plain `<Card>` with its default `--bg-secondary` fill. Keep transparency local to a surface where its role and contrast can be verified.

- WRONG an animated page background competing with the data and controls of a dense application.
- RIGHT solid `var(--bg-primary)` page background. Charts and data carry the visual interest.

- WRONG ParticleField, cursor-following blob, magnetic CTA, halo around icons, drop-shadow glow. Even when ambient.
- RIGHT no ambient pointer effects. Subtle hover lift on the target element is enough.

- Use `<Card>` for a form, article, or other standard content. Use `<Card size="sm">` for a compact summary or dense list.
- Nested cards select their fill automatically. Check that the fill is visible against the immediate parent in both themes, particularly on custom backgrounds.
- Use a plain layout stack when spacing alone can group the content.

- WRONG passing a partial surface ramp to `ForgeProvider`: only setting `bgPrimary`, `bgSecondary`, `bgElevated`, leaving `bgDropdown` to fall back to the default light-theme white.
- RIGHT set the full ladder together (`bgPrimary` → `bgSecondary` → `bgTertiary` → `bgDropdown` → `bgElevated`). Reason: `Select`/`Combobox` popups read `--bg-dropdown`, `DatePicker`/`TimePicker` read `--bg-elevated`, and `Dialog` uses `--bg-secondary` with `--bg-tertiary` fields. If only one is themed, popups in the same form render at different colors. When in doubt, set `bgDropdown` and `bgElevated` to the same value.

- WRONG stacking two adjacent borders on sibling elements: `<table>` rows with `border-bottom` and the pagination footer with `border-top` right beneath. The two lines render pixel-adjacent and read as a double divider on the last row, not as one strong separator. Recurring regression pattern in Table-like components.
- RIGHT only one of the two carries the divider. Forge `Table` keeps `border-bottom` per row but conditions it off on the last one: `borderBottom: isLastRow ? 'none' : '1px solid var(--border-subtle)'`. The pagination footer's `border-top` (1px `--border-color`) becomes the single visible line between body and footer. Same rule for any list/footer or section/section pair: pick which side owns the divider, drop the other.

- WRONG shipping a form control whose bounding height is dictated only by its content (a `Switch` whose box is just the 22px track, a `Checkbox` whose box is just the 16px square). It cannot be vertically aligned with `Input` (40px), `Button` (40px), or `Select` (40px) on the same row, even with `alignItems: 'center'`, because the slot heights differ.
- RIGHT every form control reserves a `min-height` matching the Forge form-field scale per size (xs=24, sm=32, md=40, lg=48, xl=56), regardless of what its visual primitive (track, square, dot) actually is. The visual stays compact and centred inside that box. Forge `Switch` follows this rule: `minHeight: sizeStyles[size].box` on the inner `<label>`, then the track is `align-items: center` inside.

## Color

- WRONG assigning a generic multicolor effect to every surface before choosing a brand accent and semantic colors.
- RIGHT select `brandPrimary` for the brand and use it selectively for primary actions and active navigation. Preserve semantic colors and measure contrast against the component foreground.

- WRONG decorative gradients on data marks and states where color has no stated meaning.
- RIGHT choose series and status colors for the information they encode and provide labels or another cue for distinctions. [Carbon color palettes](https://www.carbondesignsystem.com/building-blocks/data-visualization/color-palettes).

- WRONG `style={{ color: '#A35BFF' }}`
- RIGHT `style={{ color: 'var(--brand-primary)' }}`

- WRONG `style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}`
- RIGHT `style={{ backgroundColor: 'var(--bg-subtle)' }}` (theme-aware)

- WRONG `style={{ border: '1px solid #333' }}`
- RIGHT `style={{ border: '1px solid var(--border-color)' }}`

- WRONG `style={{ color: 'white' }}` on body text
- RIGHT `style={{ color: 'var(--text-primary)' }}` (white in dark, black in light)

- WRONG `rgba(163, 91, 255, 0.08)` for a hover state
- RIGHT `var(--bg-hover)` (a quiet, theme-aware hover surface)

- WRONG assuming any combination of `brandPrimary` and `brandOnPrimary` gives a readable `<Button variant="primary">`.
- RIGHT preserve the default solid violet and white label unless the project specifies a custom theme. If overriding `brandOnPrimary`, verify contrast on the rendered primary fill at rest, on hover, and when pressed. See [theming.md](theming.md) for theme configuration.

- WRONG pairing a gradient and a sparkle icon on a generic call to action where neither communicates a meaning.
- RIGHT use `<Button variant="primary">Action</Button>` and replace “Action” with the actual verb and object. Add an icon when it clarifies the result. Reserve sparkle icons for genuine AI feature surfaces.

## Typography

- WRONG `<h1 style={{ fontSize: 32, fontWeight: 700 }}>Title</h1>`
- RIGHT `<Heading level={1}>Title</Heading>`

- WRONG `<p style={{ color: '#999' }}>...</p>`
- RIGHT `<Text color="secondary">...</Text>`

- WRONG `<span style={{ fontSize: 12, color: '#666' }}>...</span>`
- RIGHT `<Text size="sm" color="muted">...</Text>`

- WRONG `style={{ lineHeight: 1.5 }}` on plain `<div>` wrapping text
- RIGHT `<Text>` (handles line-height per size)

- WRONG expecting a CSS class to override the inline `fontSize`, `lineHeight`, and `color` applied by `Heading` and `Text`.
- RIGHT use `Heading` for document hierarchy and the component's supported props for styling. If a reusable editorial typography treatment needs capabilities beyond those props, capture it as a Forge API requirement.

- WRONG display title with `line-height: 0.95` / `0.98` / `1.0` that wraps to 2+ lines. Descenders (g, p, y) of line 1 collide with ascenders (h, l, t) of line 2. The user reads it as "les lignes se rentrent dedans". Tight line-heights are for one-line marketing only.
- RIGHT line-height `>= 1.04` for any display that *might* wrap (`clamp(... , ... , ...)` headlines, `<Heading>` with hard `<br />`, anything with `max-inline-size` < its content). Reserve `0.95-1.02` for one-line wordmarks where you control the wrap.

- WRONG sizing every section title from a fixed percentage of the hero title.
- RIGHT choose semantic heading levels and judge the relative emphasis in context. Test natural wrapping, translation, and zoom with realistic content.

- WRONG changing the section background without checking text, icon, divider and focus colors on the new surface.
- RIGHT pair the foreground and background in the theme and verify every interactive state on the actual surface. [WCAG contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

## Buttons

- In a `Toolbar`, compose persistent choices with `ToggleGroup` and `ToggleGroupItem`. Bold and Italic can both be active, so use multiple selection. Alignment uses single selection. Use `Button` for one-time actions such as Undo.

- WRONG `<button style={{ background: 'var(--brand-primary)', color: 'white', ... }}>`
- RIGHT `<Button variant="primary">`

- WRONG building a custom dashboard tile (`<div className="my-kpi">` with `padding`, `border`, `min-height: 144`, label + big value + spark inside) when you need a KPI strip. Forge ships `KpiCard` for exactly this pattern. Symptom: every dashboard template ends up with its own slightly-different tile component and the KPIs drift apart visually across templates.
- RIGHT `<KpiCard label="Net worth" value={fmtUSD(value, 0)} delta={{ text: '+11.4%', tone: 'up' }} sparkline={series} />`. Tone is `'up' | 'down' | 'flat' | 'brand'`, drives both the delta colour and the sparkline stroke. The `value` accepts a string or any node so call sites stay simple.

- WRONG building a custom slide-in detail panel (`position: fixed`, `transform: translateX(100%)`, custom backdrop, manual Escape listener, manual body-scroll lock) for row-detail or transaction-detail drawers. Forge `Sheet` ships overlay, backdrop, Escape, body-scroll lock and animation already.
- RIGHT `<Sheet open={open} onOpenChange={setOpen} position="right" size="md" title="Details">`. Pass the detail markup as children. Never wrap `Sidebar` in `Sheet` (use `Sidebar mode="drawer"` for nav drawers).

- WRONG raw HTML `<table>` with custom `vlt-table` styling for sortable / paginated / searchable lists. The classes drift, sort/pagination ends up reimplemented on every page.
- RIGHT `<Table<RowType> data={rows} columns={cols} keyField="id" searchable searchKeys={['ticker','name']} sortable pagination pageSize={20} onRowClick={r => ...} />`. For static data use `<Table headers={headers} rows={rows} />` or compose the table parts. Follow the Data Table guide when TanStack manages the interactions.

- WRONG custom segmented horizontal bar (a flex container of coloured `<div>` segments with manual width-percent calc) for asset mix / capacity / budget breakdowns.
- RIGHT `<StackedBar data={[{ label, value, color }]} height={12} showLegend />`. Animated, percent-based, ships an inline legend with mono values, hover tooltips on segments.

- WRONG custom SVG stacked-area for allocation drift / cohort share / budget over time. Forge ships `StackedAreaChart` with the same props as `MultiLineChart` plus a `normalize` flag for percent-of-total mode and a hover tooltip that breaks down each series.
- RIGHT `<StackedAreaChart series={[...]} labels={[...]} height={260} normalize showXLabels showTooltip />`.

- WRONG hand-rolling a row of `<HStack><span style={dot}/><Text/></HStack>` swatches as a chart legend on every page.
- RIGHT `<ChartLegend items={[{ color, label, value }]} layout="row" />`. Use `shape: 'line'` and `strokeDasharray` to match a plotted series. Use `shape: 'dash'` for a dashed reference line.

- WRONG positioning a total relative to the entire chart card, so the legend moves it away from the ring center.
- RIGHT use `PieChart` with `variant="donut"` and pass the total as `centerContent`. Use `legendPlacement` to place the built-in legend beside or below the ring.

- WRONG `<button><Settings20Regular /></button>` (icon-only, no label)
- RIGHT `<Button size="icon" variant="secondary" aria-label="Settings"><Settings20Regular /></Button>`

- WRONG `<Button><svg>...</svg></Button>` for icon-only
- RIGHT `<Button size="icon" variant="ghost" aria-label="More options"><MoreHorizontal20Regular /></Button>`

- WRONG `<a href="/x" className="btn btn-primary">`
- RIGHT `<Link href="/x">Destination</Link>` for navigation. Use `Button` for an in-place action.

- WRONG mixing `Button` variants for siblings of equal importance, inventing a fake hierarchy:
  ```
  <HStack>
    <Button variant="secondary">Edit profile</Button>
    <Button variant="ghost">Log out</Button>     {/* same importance, looks subordinate */}
  </HStack>
  ```
- RIGHT same importance level → same variant; pick the variant by importance, not by "I want some visual variety":
  ```
  <HStack>
    <Button variant="secondary">Edit profile</Button>
    <Button variant="secondary">Log out</Button>
  </HStack>
  ```
  Match the visual order to task importance. In a modal, a primary Save can sit beside the built-in secondary Cancel. In a pricing card, a primary Buy can sit beside a secondary Preview.

- WRONG hand-rolled "link" with HStack + Text + ArrowRight + manual `cursor: pointer` + brand color:
  ```
  <HStack gap="xs" style={{ cursor: 'pointer', color: 'var(--brand-primary)' }}
    onClick={() => navigate('/account/templates')}>
    <Text size="sm" weight="semibold" style={{ color: 'var(--brand-primary)' }}>See all</Text>
    <ArrowRight16Regular />
  </HStack>
  ```
  The stack lacks native link keyboard and browser behavior.

- RIGHT use a link for a destination. Use a decorative arrow when it clarifies direction.
  ```tsx
  <Link href="/account/templates" variant="brand" size="sm">
    All account templates <ArrowRight16Regular aria-hidden="true" />
  </Link>
  ```
  Keep breadcrumbs and return links muted.
  ```tsx
  <Link href="/templates" variant="muted" size="sm">
    <ChevronLeft20Regular aria-hidden="true" /> All templates
  </Link>
  ```
  Use `Button variant="link"` to run an in-place action that needs text-link styling.

## Inputs and forms

- WRONG `<input type="text" className="border rounded ..." />`
- RIGHT `<Input label="..." value={v} onValueChange={setV} />`

- WRONG manual error `<p>` sibling under an input
- RIGHT `<Input error={errorMsg} />` (auto wires `role="alert"` + `aria-describedby`)

- WRONG a visible label without a programmatic association to its input.
- RIGHT use `<Input label="Billing email" type="email" required />` or pair `<Label htmlFor="billing-email">Billing email</Label>` with `<Input id="billing-email" type="email" required />`. Verify the accessible name and label click. Surface errors through `Input error`.

- WRONG `<select>...</select>` with custom styling
- RIGHT `<Select options={[...]} />`

- WRONG placeholder used as the only label.
- RIGHT a persistent associated label. Keep the placeholder for a supplemental example when needed.

## Icons

- WRONG `<div style={{ background: 'linear-gradient(135deg, #a855f7, #8b5cf6)', borderRadius: 8, width: 36, height: 36 }}>{icon}</div>` (colored pill behind icon)
- RIGHT a Fluent icon that inherits `currentColor` from its semantic context.

- WRONG emoji as structural icon: `<span>⭐</span>`
- RIGHT `<Star20Regular />` from `@fluentui/react-icons`

- WRONG mixing icon families (Material + Fluent in the same UI)
- RIGHT only `@fluentui/react-icons`

## Navigation

- WRONG `getActiveId()` falls back to `'home'` when the path has no nav item:
  ```
  const getActiveId = () => {
    const path = location.pathname
    if (path === '/') return 'home'
    if (path.startsWith('/docs')) return 'docs'
    ...
    return 'home'              // ← /account, /checkout, /auth, /terms all light up Home
  }
  ```
- RIGHT return an empty/sentinel value when no nav item matches the current path. Pages outside the navbar (account, auth callback, checkout, terms, settings deep links) should highlight nothing:
  ```
  const getActiveId = () => {
    ...
    return ''                  // no nav item is active
  }
  ```

- WRONG showing a navbar nav item as active on a page that has no logical relationship to it (e.g. Home highlighted while the user is on /account)
- RIGHT the active indicator only fires when the user is genuinely inside that section. If the page lives outside the navbar's tree, the navbar should look "neutral".

- WRONG using `<Navbar>` for a vertical menu. `Navbar` is **always** a horizontal top bar. It is never the right primitive when the menu reads top-to-bottom.
- RIGHT pick by the menu's orientation: horizontal menu uses `<Navbar>`, vertical menu uses `<Sidebar>`. The use case (docs, dashboard, settings, admin, app shell) does not change the pick. The reading direction does.

- WRONG `<Navbar>` header + a hand-rolled `<aside>` with a vertical link list to fake a sidebar.
- RIGHT use `Sidebar` with `SidebarInset` for vertical app navigation. When the site already has a global `Navbar`, put site-wide navigation in the header and local destinations in the sidebar. Give each landmark an accessible name and avoid repeating the same links in both.

- WRONG a persistent header and rail with separate hard-coded offsets that overlap when a theme, viewport or label changes their size.
- RIGHT reserve space for the rails in the page shell and derive their scroll bounds from the shell geometry. Use `Sidebar` for the navigation and `TableOfContents` for the article outline. Verify keyboard focus and anchor links below any sticky header, including at zoomed and narrow widths.

- WRONG `<Avatar name={...} src={...} />` used as a Dropdown / Popover / Menu trigger (the Avatar's built-in tooltip clashes with the menu and shows the user's name twice on hover):
  ```
  <DropdownMenu trigger={<Avatar name={user.name} />} ... />
  ```
- RIGHT pass `showTooltip={false}` whenever an `Avatar` triggers an overlay; the overlay is the disclosure, the tooltip is redundant:
  ```
  <DropdownMenu trigger={<Avatar name={user.name} showTooltip={false} />} ... />
  ```
  The same applies to any Forge primitive with a built-in tooltip when it serves as a trigger: turn the tooltip off, the open/expanded surface already discloses the meaning.

## Overlays

- WRONG custom `<div>` with `position: fixed` + backdrop for a dialog
- RIGHT compose `Dialog`, `DialogContent` and `DialogTitle` for dialog semantics and Escape handling. Verify initial focus, Tab containment, and focus restoration. [WAI dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

- WRONG render a header close icon plus a second Cancel or Close in the footer.
- RIGHT choose a single built-in dismiss mode or provide your own state-aware dismissal. Put confirmation and other task actions in the actual footer. When a submit button lives outside its form, associate it with the form's ID via the `form` prop.

- For permanent deletion, revocation or irreversible data loss, set `destructive` on `AlertDialogContent`. In the React Aria trigger composition, set it on `AlertDialog`. Forge supplies the inline title icon and uses the `danger` Button variant for `AlertDialogAction`, with a white label on a solid danger fill. Reserve `AlertDialogMedia` for information about the affected item, such as its image.
- Name the affected object in the title and explain the consequence in `AlertDialogDescription`. Put one `AlertDialogCancel` followed by the explicitly named `AlertDialogAction` in the transparent, top-bordered `AlertDialogFooter`, for example “Cancel” and “Delete account”. Keep initial focus on Cancel.

- WRONG `<Sidebar>` wrapped in `<Sheet>` on mobile
- RIGHT `<Sidebar sections={sections} mode="drawer" open={open} onClose={close} />` (same component, built-in overlay)

- WRONG custom tooltip via `position: absolute`
- RIGHT `<Tooltip content="...">...</Tooltip>`

- WRONG using `z-index: 9999` because something is above the modal
- RIGHT the `Z_INDEX` scale (`dropdown=200`, `popover=210`, `tooltip=220`, `modal=410`, `toast=510`); pick the right key

## Responsive

- WRONG `@media (max-width: 768px) { ... }` in a `.css` file
- RIGHT `const isMobile = useIsMobile()` and branch in JSX

- WRONG `window.innerWidth < 768` for responsive logic
- RIGHT `useBreakpoint()` or `useIsMobile()`

- WRONG hardcoded breakpoint values in responsive logic
- RIGHT responsive prop objects: `columns={{ xs: 1, md: 2, lg: 3 }}`, `py={{ xs: '2rem', md: '4rem' }}`

- WRONG `style={{ width: '100%' }}` on a page-level wrapper (the outermost section container that already sits inside a `Container` or page-padded parent)
- RIGHT let the wrapper size itself naturally; reserve `width: 100%` for inner blocks (image, input, child of an explicit-width parent). Reason: `width: 100%` on a page-level element combined with the parent's horizontal padding can push the box past the viewport when the box also has its own padding/margin/border, and even with `box-sizing: border-box` it cancels the parent's intended insets. Use `Container` for centered max-width, `PageSection` for page rhythm, and skip explicit width on outer wrappers.

- WRONG hardcoded `font-size: clamp(28px, 4.4vw, 44px)` on display text whose floor is too high for narrow phones, leaving 28px text in a 220px-wide content area
- RIGHT clamp floors for display text should sit around 18-22px on phones: `clamp(20px, 4.4vw, 44px)`. Pair with `overflow-wrap: anywhere` on long titles, ingredient lists, or hand-written labels.

- WRONG hardcoded `gap={56}` (or any large pixel gap) in `<Marquee>` / `<Grid>` / `<HStack>` without a mobile reduction
- RIGHT for marquee, drop the gap on small screens via a CSS class. For grids/stacks, prefer Forge gap tokens (`gap="md"`) which already scale with the spacing system.

- WRONG keeping a dense gallery at the same column count on narrow screens.
- RIGHT pass `columns={isMobile ? 2 : 3}` to `ImageGallery`, which accepts `2 | 3 | 4 | 5`. Use responsive `Grid` with `ImageTile` when the design needs a one-column breakpoint. Verify that the chosen layout exposes the image interaction the page requires.

- WRONG keeping a 5fr / 7fr two-column layout until 900px so it crushes on 768px tablets
- RIGHT stack at `768px` (md). Match the design system's md breakpoint (`useIsMobile` flips at md by default) so JS branches and CSS breakpoints land together.

- WRONG a secondary rail that buries essential actions after a long article on mobile, or visual reordering that disagrees with keyboard order.
- RIGHT put navigation and important actions where users need them in the reading order. Preserve a matching tab order when `Grid` reflows or when `useIsMobile()` chooses a compact alternative. Verify one operable instance of each action and a clear destination for every link.

## Motion

- WRONG `transition: all 0.5s` for a hover
- RIGHT `var(--duration-snappy)` (120ms) or `var(--duration-fast)` (90ms)

- WRONG animating every offscreen element on mount
- RIGHT `<Motion whileInView viewport={{ once: true }}>` so it only plays when visible

- WRONG custom `@keyframes` in a `.css` file for a standard entrance
- RIGHT `Motion` component or existing keyframes in `wss3-forge/styles/animations.css`

- WRONG `animation: ... 2s ease` for an interaction response
- RIGHT keep interactions under 300ms; 2s belongs to ambient/hero motion only

- WRONG custom cursor effects: cursor-following blob, magnetic CTA pull, swapped pointer, halo around the cursor. They feel cheap, fight muscle memory, and on mobile they do nothing. The user perceives them as "tape-a-l'oeil" not "premium".
- RIGHT keep the native cursor and the default Forge hover and focus states. Use motion when it explains a meaningful change, and verify the experience with reduced motion.

## Copy

- WRONG em dash in UI, commits, comments, or subtitles: `Ship fast [em dash] easy`
- RIGHT period, comma, colon, line break: `Ship fast. Easy.`

- WRONG all-caps section titles forced via `textTransform: uppercase`
- RIGHT natural-case `Heading`; uppercase only for `<Label>` or `Badge`-style chips

- WRONG "Please click here to continue"
- RIGHT verb-first: "Continue" on the button

## State and logic

- WRONG `try/catch` around a call that cannot throw
- RIGHT let it run. See the project CLAUDE.md rule on no error handling for impossible scenarios.

- WRONG fallback rendering for a prop whose type says it is always set
- RIGHT trust the type

- WRONG feature flag around new code with no old code to compare against
- RIGHT ship it directly

## Comments

- WRONG `// set loading to true` above `setLoading(true)`
- RIGHT no comment; the identifier says it

- WRONG `// used by the OnboardingFlow`
- RIGHT belongs in the PR description, not the code

- WRONG multi-paragraph docstring on an internal helper
- RIGHT one short line only when the WHY is non-obvious (hidden constraint, workaround, invariant)
