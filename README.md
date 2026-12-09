# npm-rzjnzk-react

JavaScript React components in independently published npm
packages, managed with pnpm workspaces and built directly with esbuild.
Standalone Node tooling uses `.mjs`; package ESM uses `.js` under
`type: "module"`, and JSX source uses `.jsx`.

## Develop

With NVM installed, run the setup script from the repository root:

```sh
npm run setup
```

The script installs and activates the Node version in `.nvmrc` and installs
workspace dependencies with the pinned pnpm version. pnpm does not need to be
installed globally. Start the playground with:

```sh
npm run dev
```

The playground root lists every component package. Select a component to open
`/<package-directory>` (for example, `/react-login-form`). That page is only
the component, with no playground frame around it. Adding or
removing a valid package directory while Vite is running refreshes the list.
Package source changes are loaded directly from `packages/` and update live.

### Build workspace packages in dependency order

```sh
pnpm build
```

### Build packages and verify their outputs and component behavior

```sh
pnpm test
```

## Versioning and publishing

Each package version is the `version` field in that package's `package.json`.
Leave that field unchanged. A changeset file records the semver increment, and
the publish workflow applies it.

After changing a package, run:

```sh
pnpm changeset
```

Select the changed package or packages, choose a bump, and enter a short
summary. The command writes a file under `.changeset/`:

```md
---
"@rzjnzk/react-button": patch
---

Fix button focus styling.
```

The bump is applied to the version already in `package.json`. From `0.1.0`:

- `patch` is a backward-compatible bug fix and becomes `0.1.1`.
- `minor` is a backward-compatible feature and becomes `0.2.0`.
- `major` is a breaking API or behavior change and becomes `1.0.0`.

When several changeset files name the same package, the highest bump is used:
`major`, then `minor`, then `patch`.

Commit the component change together with the changeset, then push that commit
to `main` or `master`:

```sh
git add packages/react-button .changeset
git commit -m "Fix button focus styling"
git push origin main
```

A push to any other branch does not publish. The publish workflow runs on
`main` and `master`. It installs dependencies, runs `pnpm test`, and opens or
updates a pull request titled "Version Packages" against the branch that was
pushed. Package lists are not hardcoded in the workflow. That pull request
runs `pnpm version-packages`, which writes the new version into `package.json`,
updates the changelog, refreshes the lockfile, and removes the changeset file.

Review the version numbers and changelog on that pull request. Merging it
pushes to the same branch and runs the workflow again. With no changeset files
left, the workflow runs `pnpm release`: it builds the workspace and runs
`changeset publish`. npm receives each public package whose `package.json`
version is not already in the registry, and GitHub receives a release for each
published package.

A package whose current version is already on npm stays unpublished when the
push contains no changeset for it. Editing its source and pushing to `main`
or `master` does not release that edit. The next changeset for that package
releases the source on the branch when the version pull request is merged.

Leave `pnpm version-packages` and `pnpm release` to the workflow. Running them
locally applies the bump, or publishes from your machine, ahead of that pull
request.

For the first publish of a new npm package, publish that package once from a
trusted local session and configure its GitHub Actions trusted publisher in
npm for this repository and the workflow file `publish.yml`. These are one-time
npm-side steps. Later version releases use GitHub OIDC and need no long-lived
npm token.

## Adding a component

Create one with the package directory name in kebab-case:

```sh
npm run new react-alert-dialog
```

`npm run new` asks for the name when you leave it off. The name you pass is
the directory and the npm name, so this creates `packages/react-alert-dialog`
(`@rzjnzk/react-alert-dialog`) and an `AlertDialog` component. Include
`react-` in the name when the package should use that namespace. A name such
as `alert-dialog` creates `@rzjnzk/alert-dialog` instead. The script copies
the boilerplate with that name filled in and runs the workspace install. A
new package starts at `0.0.0`, so a minor changeset publishes `0.1.0`.

Each component is a workspace package under `packages/`. The directory is
lowercase kebab-case and the npm name matches it. For example:

```text
packages/react-alert-dialog/
    package.json             # name: @rzjnzk/react-alert-dialog
    src/
        index.js             # default export used by the playground
        AlertDialog.jsx
        AlertDialog.module.scss
```

The package manifest must include a `build` script using
`node ../../scripts/build-package.mjs`, plus the package's dependencies and
React peer dependencies. Export the component as the default from
`src/index.js` (and named exports for consumers, if desired). The workspace
build, Vite source resolution, playground route, and Changesets all discover
packages from their directories and manifests; no component list needs
updating elsewhere. The package directory alone is not enough: npm needs a
manifest/version, and the playground needs a component entry point.

Package names must match their directories. Put `react-` in the directory
name when that package should use the React namespace:
`packages/react-alert-dialog` is `@rzjnzk/react-alert-dialog`, and its
playground route is `/react-alert-dialog`. A directory without that prefix,
such as `packages/alert-dialog`, is `@rzjnzk/alert-dialog`. The `theme`
package stays `@rzjnzk/theme` because it is shared tokens, not a component. Vite
refreshes its component catalog when a package directory, manifest, or entry
point is added or removed. `npm run new` installs for you. Run `pnpm install`
after you add or remove a package by hand, or after you change package
dependencies, so the workspace lockfile stays current.
Removing a directory removes it from the workspace and playground; npm
packages already published remain on npm and must be deprecated or unpublished
separately.

The `theme` package supplies shared Sass variables and mixins. It has no
default React component export, so it is not listed as a playground component.
A component build uses it through Sass and writes the resulting values into
that component's CSS. Declare it as a `devDependency` of a component that
uses those Sass files.

Consumers install only the component and their application's React peers:

```sh
pnpm add @rzjnzk/react-button react react-dom
```

```jsx
import { Button } from "@rzjnzk/react-button";

<Button onClick={() => console.log("Clicked")}>Click me</Button>;
```

Packages provide ESM/CJS exports. The shared esbuild script compiles JSX and
SCSS modules, emits both JavaScript formats and CSS, and keeps package and peer
dependencies external. Entry points import their CSS automatically. CSS is
marked as a side effect so production tree shaking keeps it. Use a
CSS-capable bundler such as Vite; direct Node execution of CSS imports is not
supported.

Component styles are scoped to the component. The published CSS contains
ordinary declarations, such as `background: #4f46e5`. Pass `className` from
the application component that renders it, and import the override CSS there.
One class beats the component rules. `style` beats both. An override does not
delete the component rule from the bundle. The browser resolves the two rules.

For component Sass, the theme exports `pkg:@rzjnzk/theme/scss`. Declare the
theme as a devDependency and enable Sass's `NodePackageImporter` in the build
tool:

```scss
@use "pkg:@rzjnzk/theme/scss" as theme;

.control:focus-visible {
    @include theme.focus-ring;
}
```

See the theme package README for the Sass variables.
