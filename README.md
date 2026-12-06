<div align="center">

<img src="https://raw.githubusercontent.com/Webba-Creative-Technologies/forge/main/.github/assets/banner.png" alt="Webba Forge: React component library with built-in motion and AI skills" width="100%" />

# Forge

A React component library with built-in motion, themeable tokens, and a Forge skill for Claude Code and Codex.

[![npm version](https://img.shields.io/npm/v/wss3-forge.svg?style=flat&color=8B5CF6)](https://www.npmjs.com/package/wss3-forge)
[![license](https://img.shields.io/npm/l/wss3-forge.svg?style=flat&color=8B5CF6)](./LICENSE)
[![bundle size](https://img.shields.io/bundlephobia/minzip/wss3-forge?style=flat&color=8B5CF6)](https://bundlephobia.com/package/wss3-forge)
[![types](https://img.shields.io/npm/types/wss3-forge.svg?style=flat&color=8B5CF6)](./dist/index.d.ts)

[Documentation](https://forge.webba-creative.com) · [Components](https://forge.webba-creative.com/docs/components) · [Forge 1 to 2 migration](skills/forge/migration.md) · [Motion](https://forge.webba-creative.com/motion) · [Discord](https://discord.gg/DwzReVGzdp)

</div>

---

## Install

```bash
npm install wss3-forge
npx wss3-forge init
```

`@fluentui/react-icons` is a runtime dependency and installs automatically. The `init` command copies the Forge skill into `.claude/skills/forge/` so Claude Code can invoke it via `/forge`. Safe on existing projects, it asks before overwriting.

Versions use WSS.Forge.patch. Forge 2 is `wss3-forge@3.2.x`. A new Forge generation can change component APIs, so applications should pin an exact version or use a tilde range such as `~3.2.0`. See the [Forge 1 to Forge 2 migration guide](skills/forge/migration.md) before upgrading an existing 3.1 application.

## Quick start

```tsx
import { ForgeProvider, Card, Heading, Text, Button, VStack } from 'wss3-forge'
import 'wss3-forge/styles'

export default function App() {
  return (
    <ForgeProvider mode="dark">
      <Card padding="lg">
        <VStack gap="md">
          <Heading level={2}>Welcome</Heading>
          <Text color="secondary">
            Forge ships components, motion, and a token system out of the box.
          </Text>
          <Button variant="primary">Get started</Button>
        </VStack>
      </Card>
    </ForgeProvider>
  )
}
```

`ForgeProvider` is required. Without it, CSS variables are missing and components render unstyled.

Works with Vite, Next.js (app or pages router), Remix, and any React 18+ setup.

### Next.js App Router

Import the global stylesheet in the root layout. Put the provider and interactive Forge compositions in client components. The root layout can stay a server component.

```tsx
// app/providers.tsx
'use client'

import type { ReactNode } from 'react'
import { ForgeProvider } from 'wss3-forge'

export function Providers({ children }: { children: ReactNode }) {
  return <ForgeProvider mode="dark">{children}</ForgeProvider>
}
```

```tsx
// app/layout.tsx
import type { ReactNode } from 'react'
import 'wss3-forge/styles'
import { Providers } from './providers'

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Providers>{children}</Providers></body></html>
}
```

See the [Next.js client boundary](https://nextjs.org/docs/app/getting-started/server-and-client-components) and [global CSS guide](https://nextjs.org/docs/app/getting-started/css).

## Features

- **100+ components** across layout, forms, navigation, data display, feedback, overlays, charts, media, and utilities. One import path: `'wss3-forge'`.
- **First-class motion**. `Motion`, `AnimatePresence`, `Stagger`, `Marquee`, `RevealOnScroll`, `Parallax`, `Magnetic`, `Tilt`, `Starfield`, plus 17 hooks (`useMotionValue`, `useScrollMotion`, `useReducedMotion`, and more). Respects `prefers-reduced-motion` everywhere.
- **Token-based theming**. Every color, radius, spacing, shadow, duration, and easing is a CSS variable. Override the whole theme by passing flat tokens to `ForgeProvider`. Built-in dark and light modes.
- **TypeScript-first**. Public components and their prop types are available from `wss3-forge`, with generic props and typed variants where supported.
- **Accessibility**. ARIA roles, keyboard handlers, focus traps, and `aria-*` plumbing on Dialog, Tabs, Tooltip, Popover, Combobox, Slider, NumberInput, Sheet, Avatar, Progress.
- **Forge-only icons**. Fluent UI 2 (`{Name}{Size}{Style}`). One icon library, one stroke weight, one convention.
- **Forge skill**. Claude Code and Codex can read the design checklist and look up the APIs and recipes for the installed version. See [skills/forge](./skills/forge).
- **Built for production**. Zero runtime dependencies beyond peer (`react`, `react-dom`) and `@fluentui/react-icons`. ESM and CJS bundles.

<p align="center">
  <img src="https://raw.githubusercontent.com/Webba-Creative-Technologies/forge/main/.github/assets/components-showcase.png" alt="A selection of Forge components: search, pricing card, payment notification, stat tile, badges, storage bars" width="100%" />
</p>

## What is inside

| Category | Highlights |
|---|---|
| **Layout** | Container, Grid, VStack, HStack, Box, Flex, PageSection, AspectRatio, Show, Hide |
| **Buttons** | Button, FloatButton, ButtonGroup, CopyButton, BackToTop |
| **Typography** | Heading, Text, Label, Link, Kbd, InlineCode, CodeBlock, Highlight, TextTruncate |
| **Forms** | Input, Textarea, Select, SearchInput, Checkbox, Switch, Radio, Slider, DatePicker (single or range), TimePicker, ColorPicker, Combobox, Cascader, MentionInput, NumberInput, InputOTP, PhoneInput, PasswordInput, TagInput, FileUpload, Rating, Form, FieldGroup |
| **Cards** | Card, KpiCard, PricingCard |
| **Navigation** | Navbar, Sidebar, BottomNav, Breadcrumbs, Pagination, Stepper, Toolbar, Tabs, Pills, NavigationProvider |
| **Overlays** | Dialog, AlertDialog, Sheet, Drawer, Popover, HoverCard, Tooltip, InfoTooltip, DropdownMenu, ContextMenu, Command, CommandDialog, Tour |
| **Feedback** | Alert, Notification, Toast (Base UI or Sonner entry), Progress, ProgressRing, Spinner, Skeleton, SplashScreen |
| **Data** | Table, VirtualList, Accordion, Calendar, Countdown, Descriptions, TimeAgo, Timeline, TreeView |
| **Charts** | LineChart, MultiLineChart, BarChart, StackedBar, PieChart, AreaChart, StackedAreaChart, Sparkline, ChartLegend |
| **Media** | ImageGallery, Carousel, VideoPlayer, AudioPlayer |
| **Badges & Avatars** | Badge, StatusBadge, PriorityBadge, CountBadge, Avatar, AvatarStack, AvatarGroup, AvatarCard, AvatarList |
| **Motion (50+ primitives)** | Motion, AnimatePresence, MotionConfig, Stagger, RevealOnScroll, Parallax, Magnetic, Tilt, Spotlight, GradientText, Typewriter, Marquee, Starfield, ConstellationGrid, ParticleField, MeshGradient, NetworkGraph, Confetti, FlipCard, ScratchCard, HoloEffect |
| **Hooks** | useTheme, useNotification, useIsMobile, useBreakpoint, useDraggableScroll, useClickOutside, useDebounce, useThrottle, useLocalStorage, useKeyboardShortcut, useMotionValue, useScrollMotion, useReducedMotion, useMagneticAttraction, useTilt, useInView, useScrollReveal |

The full reference lives in [skills/forge/components.md](./skills/forge/components.md).

## Theming

Forge exposes its design as CSS variables, all overridable through `ForgeProvider`.

```tsx
<ForgeProvider
  mode="light"
  theme={{
    brandPrimary: '#0066FF',
    radiusMd: '12px'
  }}
  fontFamily="Inter, system-ui, sans-serif"
>
  <App />
</ForgeProvider>
```

<p align="center">
  <img src="https://raw.githubusercontent.com/Webba-Creative-Technologies/forge/main/.github/assets/theming-comparison.png" alt="The same Forge UI rendered in dark and light themes side by side" width="100%" />
</p>

Tokens you can override:

- **Colors** brandPrimary, brandSecondary, bgPrimary, bgSecondary, bgTertiary, bgElevated, bgHover, bgActive, textPrimary, textSecondary, textMuted, borderColor, borderSubtle, success, warning, error, info
- **Radius** radiusXs, radiusSm, radiusMd, radiusLg, radiusXl, radiusFull
- **Spacing** spacingNone, spacingXs, spacingSm, spacingMd, spacingLg, spacingXl, spacing2xl, spacing3xl, spacing4xl
- **Shadows** Use the provider's `shadows` prop for the built-in elevations or specific overrides.
- **Motion** Use the provider's `motionScale` and `reducedMotion` props.

Full token list: [skills/forge/tokens.md](./skills/forge/tokens.md).

### Portable presets

Save the Theme Creator JSON export as `forge-theme.json`. A `ForgeThemePreset` stores version 1, the initial mode, both mode overrides, the font stack, and the shadow settings.

```tsx
import type { ReactNode } from 'react'
import { ForgeProvider, getForgeThemeProps, parseForgeThemePreset } from 'wss3-forge'
import savedTheme from './forge-theme.json'

const preset = parseForgeThemePreset(savedTheme)

export function AppTheme({ children }: { children: ReactNode }) {
  return <ForgeProvider {...getForgeThemeProps(preset)}>{children}</ForgeProvider>
}
```

`parseForgeThemePreset(input)` accepts JSON text or a decoded value and throws when the structure or version is invalid. Handle that error at the input boundary when accepting a file from a user. Pass a second argument to `getForgeThemeProps(preset, 'light')` to use a different mode. Use `serializeForgeThemePreset(preset, 'json')` to save the preset or pass `'jsx'` to generate a provider wrapper to save as `AppTheme.tsx`.

## Motion

Forge ships a complete motion system as primitives, hooks, and tokens. Every motion component reads `prefers-reduced-motion` and collapses to instant transitions when the user requests it.

```tsx
import { Motion, RevealOnScroll, Stagger } from 'wss3-forge'

<RevealOnScroll>
  <Motion
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 'slow', easing: 'gentle' }}
  >
    <Heading>Hello</Heading>
  </Motion>
</RevealOnScroll>

<Stagger delay={80}>
  {items.map(item => <Card key={item.id}>{item.title}</Card>)}
</Stagger>
```

<p align="center">
  <video src="https://raw.githubusercontent.com/Webba-Creative-Technologies/forge/main/.github/assets/motion-demo.mp4" poster="https://raw.githubusercontent.com/Webba-Creative-Technologies/forge/main/.github/assets/motion-demo-poster.jpg" autoplay muted loop playsinline width="100%">
    <img src="https://raw.githubusercontent.com/Webba-Creative-Technologies/forge/main/.github/assets/motion-demo-poster.jpg" alt="Forge motion demo: scroll reveal, marquee, magnetic hover" />
  </video>
</p>

Motion guides and live demos: [forge.webba-creative.com/motion](https://forge.webba-creative.com/motion).

## AI skills

After installing Forge, run `npx wss3-forge init` for Claude Code or `npx wss3-forge init --target codex` for Codex. Invoke `/forge` in Claude Code or `$forge` in Codex. Other assistants can read the same instructions from `node_modules/wss3-forge/skills/forge/SKILL.md`.

The skill includes:

- **SKILL.md** the required workflow for design, API lookup and verification
- **anti-patterns.md** the design checklist and examples of common generated UI mistakes
- **components.md** a guide to choosing Forge components
- **api-reference.json** generated export names, prop types, supported values, declared defaults and related types
- **block-reference.json** generated recipe IDs, install paths, dependencies, exports and props
- **tokens.md** the full token list with values
- **theming.md** ForgeProvider, dark and light modes, custom themes
- **motion.md** primitives, hooks, tokens, common compositions
- **patterns.md** ready-to-use layouts (dashboard, form, auth, modal, settings)
- **a11y.md** accessibility checklist per component

For project-level rules, link your project's instructions to the package's [AGENTS.md](./AGENTS.md). See [DESIGN.md](./DESIGN.md) for design rationale.

## CLI

```bash
npx wss3-forge init                 # Claude Code: .claude/skills/forge/
npx wss3-forge init --target codex  # Codex: .agents/skills/forge/
npx wss3-forge upgrade              # re-sync the skill after upgrading Forge
npx wss3-forge doctor               # validate the project setup
npx wss3-forge info --json          # find the project and its installed Forge
npx wss3-forge guide table --json   # choose, compose and verify Table
npx wss3-forge find "data table" --json # find exports and recipes by task
npx wss3-forge api                  # list exports and recipe IDs
npx wss3-forge api Dialog --json     # inspect the exact component API
npx wss3-forge api qr-code --json   # inspect a block's exports and props
npx --no-install wss3-forge mcp     # serve the installed references over stdio
```

Use `--target codex` with `upgrade` and `doctor` for a Codex install. Preview skill copying with `init --dry-run` or `upgrade --dry-run`. Use `init --force` (also `--yes` or `-y`) to approve replacing the existing skill, or `upgrade --force` to re-copy the current version.

The [Forge MCP setup guide](https://forge.webba-creative.com/docs/mcp) shows how to connect Codex or Claude Code to the workspace's API contracts, design guidance and bundled recipes. Review recipe plans in the client and apply them with `wss3-forge add` from the target workspace.

### Improve an existing React interface

Run `deslop` from the project root. The task guides your agent through inspecting the current UI, adopting verified Forge primitives and blocks, and checking that the app still works after the redesign.

```bash
npx wss3-forge deslop --agent codex
npx wss3-forge deslop --agent claude --scope src/screens
npx wss3-forge deslop --scope src/screens --dry-run
```

Add `--model` with a model name recognized by the selected CLI. The selected CLI must be installed on your PATH. It runs interactively using its own sign-in, workspace access and approval settings. See the [Codex CLI reference](https://developers.openai.com/codex/cli/reference) and the [Claude Code CLI reference](https://code.claude.com/docs/en/cli-reference).

Run `npx wss3-forge deslop` to print a prompt you can paste into any coding assistant. With `--dry-run`, Forge prints the prompt even when an agent is selected. Use `--scope` to name a file or directory in the project. The prompt asks the agent to preserve routes, data and working behavior, consult your installed API and block references, and apply the [Forge anti-pattern checklist](./skills/forge/anti-patterns.md#before-writing-ui).

### Install a recipe

Run these commands from the project root after installing Forge.

```bash
npx wss3-forge list
npx wss3-forge search status
npx wss3-forge view status-summary
npx wss3-forge add status-summary --dry-run
npx wss3-forge add status-summary
```

`list` accepts an optional query. `view` lists the required Forge version, source files and dependencies for one named recipe. `add --dry-run` reports which files would be created, left unchanged or replaced. Use `--json` with these commands for machine-readable output.

`add` skips identical files and checks for file conflicts and incompatible dependencies before writing. Review any conflicts in the dry run before using `--force` to replace files. Install reported dependencies with your package manager, then rerun `add`.

The status summary installs to `components/forge/status-summary.tsx`. Import `StatusSummary` from that file and use it inside your existing provider. The packaged catalog is available at `wss3-forge/registry.json`.

```tsx
import { StatusSummary } from './components/forge/status-summary'

<StatusSummary title="Reporting API" status="operational" details="Last checked at 10:30." />
```

## Browser support

Last two versions of Chrome, Firefox, Safari, and Edge. Forge uses `color-mix`, CSS variables, `aspect-ratio`, `@container`, and `backdrop-filter`. No IE11.

## Documentation

- Live site: [forge.webba-creative.com](https://forge.webba-creative.com)
- Component reference: [forge.webba-creative.com/docs/components](https://forge.webba-creative.com/docs/components)
- Templates: [forge.webba-creative.com/templates](https://forge.webba-creative.com/templates)
- Motion: [forge.webba-creative.com/motion](https://forge.webba-creative.com/motion)
- Theming: [forge.webba-creative.com/docs/theming](https://forge.webba-creative.com/docs/theming)
- AI Integration: [forge.webba-creative.com/docs/ai-integration](https://forge.webba-creative.com/docs/ai-integration)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)

## Community

- Discord: [discord.gg/DwzReVGzdp](https://discord.gg/DwzReVGzdp)
- Reddit: [r/webbaforge](https://www.reddit.com/r/webbaforge/)
- GitHub: [github.com/Webba-Creative-Technologies/forge](https://github.com/Webba-Creative-Technologies/forge)

## License

MIT (c) Webba Creative
