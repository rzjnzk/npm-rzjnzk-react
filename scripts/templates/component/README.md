# __PACKAGE__

```sh
pnpm add __PACKAGE__ react react-dom
```

```jsx
import { __COMPONENT__ } from "__PACKAGE__";

export function Example()
{
    return <__COMPONENT__></__COMPONENT__>;
}
```

Styles load with the component as ordinary CSS. Use a bundler with CSS support, such as [Vite](https://www.npmjs.com/package/vite)&mdash;raw Node.js cannot execute CSS imports. Sass does not need to be installed separately.

Pass `className` from the component that renders this one, and import the override there. One class beats the built-in rules. `style` beats both, The original declarations stay in the CSS.
