# @rzjnzk/theme

Internal, React-free design tokens used automatically by `@rzjnzk` components.
Do not install or import this package in consuming applications: components
depend on it and import its CSS for you.

Tokens are scoped to `.rzjnzk-theme`, which components apply to their own
elements. There are no `:root`, `body`, or global element styles.
Override `--rz-*` properties with a class on a component.

This package is published because component packages need it as a transitive
dependency; "internal" describes its API, not npm's `private` setting.
