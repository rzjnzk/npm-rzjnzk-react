# Project intentions

- This repository is a JavaScript React component library published as multiple
  independent npm packages. Packages may depend on other workspace packages;
  keep those dependencies explicit and publishable.
- Shared styling and design tokens belong in the theme package so components
  look cohesive by default. Keep styles scoped so they do not reset or style
  unrelated application elements.
- Define shared compile-time Sass variables and mixins in the theme package.
  Component builds write those values into ordinary CSS declarations.
- Components should be useful and attractive out of the box, but highly
  customizable. Forward appropriate native props, including `className` and
  `style`. Keep component selectors at zero specificity so a consumer class
  passed to the component takes precedence. Do not use CSS variables for
  component customization.
- Prefer straightforward, established JavaScript tooling and pnpm workspaces
  over TypeScript-oriented wrappers or unnecessary monorepo orchestration.
  Preserve package exports, peer dependencies, automatic CSS loading, and
  dependency-ordered builds when changing the build or adding packages.
- Keep package and root documentation current, and test behavior and published
  package outputs when changing components or build infrastructure.
