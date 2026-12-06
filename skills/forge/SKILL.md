---
name: forge
description: Build, extend, theme, or review React interfaces in apps that use wss3-forge. Use when choosing Forge components or registry blocks, composing a screen, styling interaction states, or cleaning up generated UI.
---

# Forge Design System

## Before writing UI

1. Work from the app workspace that owns the route. Read its project instructions and a neighboring route. Run `npx wss3-forge info --json` using the installed package to identify the project, package version, optional backend dependencies and skill version. Inspect the existing provider, global styles, router, theme and local components. Follow the backend already used for the relevant component family. For a new composition without an established backend, start with the root `wss3-forge` entry. If Forge is missing, use [getting started](getting-started.md) before introducing it.
2. Describe the task in product terms and check for a local implementation. Search Forge by outcome with `npx wss3-forge find 'rename dialog' --json`. Use the [component decisions](components.md) and [composition guide](patterns.md) to choose between a component and a recipe. A recipe fits a complete interaction, such as a file share dialog. Compose existing primitives for a screen whose workflow is unique to the app.
3. Use `npx wss3-forge api Dialog --json` for the precise root export and props. When using an optional entry, pass its backend, for example `npx wss3-forge api Dialog --backend radix --json`. Confirm the import, required subcomponents, defaults, variant values, controlled state and callbacks in that entry. Read the corresponding guide or the installed declarations and source for behavior the schema omits. A similarly named component in another entry can have different props.
4. For a recipe, use its exact ID with `npx wss3-forge api rename-dialog --json` and inspect the files and dependencies with `npx wss3-forge view rename-dialog --json`. Review placement and existing edits with `npx wss3-forge add rename-dialog --dry-run` before installing. Prefer reusing an existing local copy when it already owns the workflow.
5. Apply the [anti-pattern checklist](anti-patterns.md#before-writing-ui). Use public Forge components, semantic tokens and Fluent UI 2 icons. Keep the existing provider and use supported props or product-level composition for customization. Verify any API omission in the installed source before falling back to platform primitives. Keep that fallback focused on the missing requirement.

If the [Forge MCP server](https://forge.webba-creative.com/docs/mcp) is connected, call `forge_info`, `forge_find` and `forge_api` for the same versioned lookup. Use `forge_view_recipe` and `forge_plan_recipe` to review files, dependencies and conflicts before applying the recipe with the CLI. Use `forge_guidance` to read task-specific rules.

When an API contract includes `variants`, choose the branch that matches the feature before selecting props. The top-level prop list summarizes all branches. For example, choose between data-driven, simple and composed `Table` before using its callbacks or children. Look up its `anatomy` entries individually to confirm each part's contract, then use a complete example from the corresponding guide to confirm their placement.

Use the guide's implementation guidance to decide when to choose the component, what to compose around it and what to verify in the rendered interface. Read it offline with `npx --no-install wss3-forge guide <slug> --json` or call `forge_guidance` with `topic: "component-guide"` and the guide slug in `section`. Follow `links.markdown` for runnable examples and backend contracts. Check the version printed on the guide against the installed package before using those examples. Run `guide` without a slug to list available guides.

For offline inspection, read the matching version's [API index](api-reference.json), [optional backend contracts](primitive-api/index.json) and [recipe contracts](block-reference.json). In a source checkout, use `node packages/webba-forge/bin/cli.js` in place of `npx wss3-forge`. Refresh the installed skill after upgrading the package. Check the app's lockfile or installed declarations when the skill and the app resolve different versions.

## References by task

- Run `npx wss3-forge deslop` to prepare a UI cleanup task for an existing project. Pass `--agent codex` or `--agent claude` to start applying it with that interactive CLI. Use `--scope` for a particular app file or directory and `--dry-run` to preview the task first.
- [getting-started.md](getting-started.md) for installing Forge and wrapping the app in its provider.
- [components.md](components.md) for choosing primitives, including [layout](components.md#layout-decision), [forms](components.md#forms-decision), [overlays](components.md#overlay-decision), and [cards](components.md#cards-decision).
- [api-reference.json](api-reference.json) for the packaged export and prop index, and [block-reference.json](block-reference.json) for the packaged registry and block prop index.
- [patterns.md](patterns.md) for full-screen compositions and [authoring blocks](patterns.md#creating-a-block).
- [design.md](design.md), [tokens.md](tokens.md), and [theming.md](theming.md) for UI decisions, semantic tokens, and provider configuration.
- [a11y.md](a11y.md) and [motion.md](motion.md) for interactive behavior, reduced motion, and accessible feedback.
- [anti-patterns.md](anti-patterns.md) for concrete corrections and a deeper review of generated interfaces.
- [primitive-backends.md](primitive-backends.md) for optional Base UI, Radix and React Aria imports, dependencies and state conventions.
- [migration.md](migration.md) and [faq.md](faq.md) for upgrades and troubleshooting.

## Before delivery

Run the project's type checks and relevant tests. Open the affected route with realistic content at narrow and wide widths. Follow the primary task and confirm its result, including focus restoration for overlays. Use the full [generated interface review](anti-patterns.md#generated-interface-review) when auditing AI-generated UI.
