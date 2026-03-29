# pnpm GVS TypeScript repro

Minimal reproduction for [pnpm/pnpm#9739](https://github.com/pnpm/pnpm/issues/9739) — `enableGlobalVirtualStore` breaks TypeScript type inference.

## Reproduce

```bash
pnpm install
cd packages/app && pnpm exec tsc --noEmit
```

**With GVS (default in this repo):** 1 error

```
src/map.tsx(17,17): error TS7006: Parameter 'e' implicitly has an 'any' type.
```

**Without GVS:** 0 errors

```bash
# from repo root
sed -i '' 's/enableGlobalVirtualStore: true/enableGlobalVirtualStore: false/' pnpm-workspace.yaml
rm -rf node_modules && pnpm install
cd packages/app && pnpm exec tsc --noEmit
# ✅ 0 errors
```

## What's happening

`react-map-gl` re-exports Mapbox GL event types. Without GVS, TypeScript resolves these through the `.pnpm` virtual store's sibling `node_modules`. With GVS, packages live at `~/Library/pnpm/store/v11/links/...` and TypeScript can't follow the symlink chain to resolve the event parameter types — they collapse to `any`.

The `onClick` callback's `e` parameter should be `MapMouseEvent` but resolves as `any` with GVS.

## Bin shim fix

`@pnpm/plugin-esm-node-path` is included as a `configDependency` to fix a separate GVS issue where bin shims (e.g., `tsc`) reference dead `.pnpm/<pkg>@<version>/` paths.

## In a larger monorepo

In our 24-package production monorepo, GVS causes 302 type errors across `react-aria-components`, `motion`, `react-map-gl`, `next`, `react-error-boundary`, `input-otp`, and `react-datocms`. `packageExtensions` adding `@types/react` reduces to 31 — the remaining (like this repro) are unfixable without a pnpm-side change.

Full writeup: https://md.solberg.is/3402df2badde0cf03f51b9d1db3a585d

## Environment

- pnpm 10.32.1 (same on 11.0.0-beta.3)
- TypeScript 5.9.3
- Node 24.12.0
- macOS, Apple Silicon
