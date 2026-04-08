## Summary

Add a failing regression test for `enableGlobalVirtualStore` breaking plain TypeScript inference when a library `.d.ts` depends on consumer-provided React types.

## Repro

Standalone repro repo:

- https://github.com/jokull/pnpm-gvs-repro

The repro uses plain `tsc --noEmit` and does not depend on `tsgo`.

With `enableGlobalVirtualStore: true`, it fails with:

```text
src/map.tsx(20,17): error TS7006: Parameter 'e' implicitly has an 'any' type.
```

With `enableGlobalVirtualStore: false`, the same repo passes with zero TypeScript errors.

The upstream pnpm test in this PR uses a smaller packed local fixture instead of the full `react-map-gl` stack:

- a local `component-lib` tarball with a `.d.ts` that imports `react`
- app deps on `react`
- app devDeps on `@types/react` and `typescript`
- a `.tsx` consumer where the callback parameter should be inferred

That reduced fixture reproduces the same failure mode while keeping the pnpm test focused on installed layout.

## Why this is different from #9618 / #11119

`#11119` appears to address missing hoisted aliases inside GVS package directories.

This case is different: after TypeScript realpaths into the GVS package directory, it resolves `react` from the shared store layout and loses visibility of the consumer's `@types/react`.

So this PR only adds coverage for the `#9739` failure mode.

## Issue

- Fixes test coverage for https://github.com/pnpm/pnpm/issues/9739
