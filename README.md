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

## Root cause

**Standard mode:** `.pnpm/react-map-gl@8.1.0_.../node_modules/` is a merged view — it contains sibling symlinks to the package's deps AND `@types/*` from the consumer's devDependencies:

```
node_modules/.pnpm/react-map-gl@8.1.0_.../node_modules/
├── react-map-gl/     ← the package
├── mapbox-gl/        ← dependency
├── @types/mapbox-gl/ ← consumer's @types, available as sibling ✅
```

**GVS mode:** Each package gets an isolated store entry. `children` (siblings) are built only from `pkgSnapshot.dependencies` (`lockfileToDepGraph.ts:150-155`). Consumer-provided `@types/*` are NOT included:

```
~/Library/pnpm/store/v10/links/@/react-map-gl/8.1.0/<hash>/node_modules/
├── react-map-gl/     ← the package
├── mapbox-gl/        ← dependency (symlink to its own GVS entry)
├── react/            ← peer dep
└── (no @types/)      ← consumer's @types NOT here ❌
```

TypeScript resolves `react-map-gl` to its realpath in the store → follows `mapbox-gl` (also in store) → looks for `@types/mapbox-gl` as sibling → not found → event params collapse to `any`.

**Why `packageExtensions` partially work:** They add `@types/react` as a declared dependency, making it a sibling in the GVS entry. But this only helps when the missing types are for peer deps. For transitive type deps like `@types/mapbox-gl` (which the consumer provides), there's no workaround.

The structural difference: standard mode's `.pnpm` entry merges the resolution context. GVS isolates to declared deps only.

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
