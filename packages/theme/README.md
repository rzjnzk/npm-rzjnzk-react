# @rzjnzk/theme

Shared, React-free Sass variables and mixins. Component builds read them and
write ordinary CSS declarations into each component. Applications that install
a component do not need to install the theme or compile Sass.

## Sass for component authors

Declare `@rzjnzk/theme` as a devDependency and configure Sass's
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
variables emit no CSS on their own. A component package bakes the values in
when it builds. Changing a Sass variable later does not change a component
that is already built. Consumers override a component with their own class or
`style`, passed to that component.
