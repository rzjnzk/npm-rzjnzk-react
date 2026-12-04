# npm-rzjnzk-react

JavaScript (ESM + JSX) React components in independently published packages,
managed with pnpm workspaces and built directly with esbuild. There are no
TypeScript sources or declarations.

## Develop

Use the Node LTS version in `.nvmrc` and pnpm 12.26.0:

```sh
nvm install
nvm use
npm install --global pnpm@12.26.0
pnpm install
pnpm dev
```

Open the URL Vite prints (normally http://localhost:5173).
Development resolves the workspace packages directly to source, so changes to
JSX, SCSS modules, and theme SCSS update immediately without a separate build
watcher. Production builds use the actual package outputs instead.

```sh
pnpm build       # builds workspace dependencies before their dependents
pnpm test        # build and verify package output and button behavior
```

## Packages

- `packages/theme`: shared Sass variables and mixins, plus compiled CSS design
  tokens scoped to `.rzjnzk-theme`.
- `packages/button`: a native button with SCSS modules, prop/ref forwarding,
  React/ReactDOM peers, and a `workspace:*` dependency on the theme.
- `apps/playground`: a private Vite + React development app.

Consumers install only the component (plus their application's React peers):

```sh
pnpm add @rzjnzk/button react react-dom
```

```jsx
import { Button } from "@rzjnzk/button";

<Button onClick={() => console.log("Clicked")}>Click me</Button>;
```

No theme import, provider, or Sass tooling is needed. The theme is internal in
usage, but published to npm as a transitive dependency, not marked `private`.
Both packages provide ESM/CJS exports. The shared esbuild script compiles JSX
and SCSS modules, emits both JavaScript formats and CSS, and keeps package and
peer dependencies external. Entry points import their CSS automatically. CSS is marked as a side
effect so production tree shaking keeps it. Use a CSS-capable bundler such as
Vite; direct Node execution of CSS imports is not supported.

Tokens do not affect `:root`, `body`, or unrelated host elements. Customize
`--rz-*` variables through a class or inline `style` passed to a component;
inline styles also override the component's ordinary CSS declarations. As with
normal CSS, class-based overrides depend on specificity and stylesheet order.
The button defaults to
`type="button"`; pass `type="submit"` for native form submission.

## Build tooling

pnpm workspaces link local packages and build them in dependency order; Changesets
versions and publishes them. esbuild bundles each package's source and converts
JSX, while the Sass plugin handles SCSS modules. `scripts/build-package.js`
produces ESM and CommonJS entry points and their CSS for packages using that
script. Packages declare their dependencies and peers in their own manifests.

For component authors, the theme also exports Sass at
`pkg:@rzjnzk/theme/scss`. Declare the theme as a dependency and enable Sass's
`NodePackageImporter` in the build tool. For example:

```scss
@use "pkg:@rzjnzk/theme/scss" as theme;

.control:focus-visible {
    @include theme.focus-ring;
}
```

See the theme package README for Sass variables and runtime customization.

Previously tsup wrapped esbuild and supplied library-build defaults; it was not
needed for TypeScript here. Rolldown is another general-purpose bundler, and
tsdown is a library-oriented wrapper around it for JavaScript and TypeScript.
Using esbuild directly avoids introducing another wrapper or bundler for this
small JavaScript workspace.

## Versioning and publishing

1. Run `pnpm changeset` after a package change; commit the generated changeset.
2. Push/merge to `main`. The publish workflow builds and tests the workspace.
   Changesets opens or updates a version PR with versions and changelogs.
3. Merge that PR. The next `main` run publishes new package versions and creates
   a GitHub Release for each published package. pnpm replaces `workspace:*`
   with the theme's concrete version when packing.

One-time setup:

- Create the GitHub repository `rzjnzk/npm-rzjnzk-react` with `main` as its
  default branch. Enable **Settings > Actions > General > Allow GitHub Actions
  to create and approve pull requests**.
- Publish each package's first version interactively (theme first) with your npm
  account and 2FA: run `pnpm build`, then `pnpm --filter @rzjnzk/theme publish`
  and `pnpm --filter @rzjnzk/button publish`. Use npm's official registry.
  Do this from a clean, committed repository on `main`.
- In **each** npm package's settings, add a GitHub Actions trusted publisher:
  owner `rzjnzk`, repository `npm-rzjnzk-react`, workflow `publish.yml`.
  Allow direct `npm publish`, not just staged publishing.
- Merge the initial Changesets version PR to exercise OIDC publishing.
  Configure trusted publishers shortly before this: new npm configurations
  must complete a first publish within two days.

The workflow uses OIDC, so no long-lived npm token is stored in GitHub.
Root and playground are private; theme and button are independently versioned
and published. Publish credentials and remote repository setup are not included.
