# @rzjnzk/theme

Shared, React-free Sass variables and mixins, and design tokens used
automatically by `@rzjnzk` components. Applications using those components
do not need to import the theme or compile Sass.

Tokens are scoped to `.rzjnzk-theme`, which components apply to their own
elements. There are no `:root`, `body`, or global element styles.
Override `--rz-*` properties with a class or inline `style` on a component.

## Sass for component authors

Declare `@rzjnzk/theme` as a dependency and configure Sass's
`NodePackageImporter` in your build tool. The workspace build and playground
already do this. Then use the Sass entry point:

```scss
@use "pkg:@rzjnzk/theme/scss" as theme;

.control {
    // Sass variables are compile-time values.
    border-color: theme.$color-border;

    &:focus-visible {
        @include theme.focus-ring;
    }
}
```

The variables in `scss/_tokens.scss` have `!default` values and can be
configured with Sass `@use ... with (...)` for that compilation. The mixins and
variables emit no CSS on their own. The published theme CSS is precompiled,
so changing Sass variables in another package does not change it; override
`--rz-*` CSS variables on a component for runtime customization instead.
