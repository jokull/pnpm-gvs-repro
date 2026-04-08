# Upstream Test Draft

Target repo: `pnpm/pnpm`

Suggested target file:

- `pnpm/test/install/globalVirtualStore.ts`

## Intent

Add a regression test proving that `enableGlobalVirtualStore: true` breaks plain `tsc` inference when a packed dependency's `.d.ts` imports `react`, but the consumer only provides `@types/react`.

This should fail against current pnpm and pass once `#9739` is fixed.

Repro repo:

- https://github.com/jokull/pnpm-gvs-repro

Related issue:

- https://github.com/pnpm/pnpm/issues/9739

## Fixture shape

Use a reduced local fixture in pnpm's own test suite:

- pack a local `component-lib` tarball
- app dependency: `component-lib` tarball
- app dependency: `react@18.2.0`
- app devDependency: `@types/react@18.2.79`
- app devDependency: `typescript@5.9.3`

`component-lib/index.d.ts`:

```ts
import * as React from 'react'

export type ButtonProps = {
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void
}

declare const Button: React.FC<ButtonProps>
export default Button
```

`app/src/index.tsx`:

```tsx
import Button from 'component-lib'

export function App () {
  return <Button onClick={(e) => e.currentTarget.focus()} />
}
```

`app/tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "jsx": "react-jsx",
    "module": "esnext",
    "moduleResolution": "bundler",
    "target": "es2022",
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

## Expected assertion

1. Install with `enableGlobalVirtualStore: true`.
2. Run `pnpm exec tsc --noEmit --pretty false` inside `app`.
3. Assert stderr contains:

```text
Parameter 'e' implicitly has an 'any' type.
```

4. Reinstall the same fixture with GVS disabled.
5. Assert `pnpm exec tsc --noEmit --pretty false` exits with status `0`.

## Why this is still linked to the standalone repro

The standalone repo uses the real `react-map-gl` / `mapbox-gl` chain:

- https://github.com/jokull/pnpm-gvs-repro

The upstream pnpm test should stay smaller and more isolated. The reduced `component-lib` fixture reproduces the same installed-layout failure without pulling the full map stack into pnpm's test suite.

## Why this belongs in pnpm

This is not a `tsgo` regression. The standalone repro fails with plain `tsc`, and the reduced upstream fixture does too, so pnpm can and should cover it with an installed-layout integration test.
