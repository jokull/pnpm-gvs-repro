# pnpm GVS plain tsc repro

Minimal reproduction for [pnpm/pnpm#9739](https://github.com/pnpm/pnpm/issues/9739).

This repo shows a plain `tsc` failure caused by `enableGlobalVirtualStore: true`. It is not a `tsgo`-specific repro.

## Verified state

Checked on April 8, 2026 with:

- repo pinned to `pnpm 10.32.1`
- also reproduced separately on `pnpm 11.0.0-beta.8`
- `TypeScript 5.9.3`
- `Node 24.12.0`
- macOS, Apple Silicon

## Repro

This repo enables GVS by default in `pnpm-workspace.yaml`.

```bash
pnpm install
cd packages/app
pnpm exec tsc --noEmit
```

Expected failure:

```text
src/map.tsx(20,17): error TS7006: Parameter 'e' implicitly has an 'any' type.
```

## Control

In a separate copy of the repo, change:

```yaml
enableGlobalVirtualStore: true
```

to:

```yaml
enableGlobalVirtualStore: false
```

Then reinstall and rerun:

```bash
pnpm install
cd packages/app
pnpm exec tsc --noEmit
```

Expected result: `0` TypeScript errors.

## What the fixture does

The consumer app declares:

- `react-map-gl`
- `mapbox-gl`
- `@types/mapbox-gl`

The component in [`packages/app/src/map.tsx`](./packages/app/src/map.tsx) imports `react-map-gl/mapbox` and relies on the `onClick` event parameter being inferred correctly.

With the standard `.pnpm` layout, TypeScript preserves that inference.

With GVS enabled, TypeScript resolves through the realpath in the shared store and some consumer-visible type context drops out along the way, so the callback parameter collapses to `any`.

## Current read of the bug

This repo is meant to demonstrate the failure, not to pin down the entire fix. The best current summary is:

- this is a pnpm GVS installed-layout issue affecting plain TypeScript resolution
- it reproduces with ordinary `tsc --noEmit`
- it should not be framed as only a `tsgo` problem
- the earlier `@types/mapbox-gl` sibling explanation is too narrow

## Notes

- `@pnpm/plugin-esm-node-path` is included as a `configDependency` so `tsc` bin shims work correctly under GVS.
- Upstream-facing notes in this repo:
  - [`UPSTREAM_TEST_DRAFT.md`](./UPSTREAM_TEST_DRAFT.md)
  - [`PR_DESCRIPTION.md`](./PR_DESCRIPTION.md)
