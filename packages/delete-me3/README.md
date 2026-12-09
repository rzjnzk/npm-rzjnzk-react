# @rzjnzk/delete-me3

```sh
pnpm add @rzjnzk/delete-me3 react react-dom
```

```jsx
import { DeleteMe3 } from "@rzjnzk/delete-me3";

export function Example()
{
    return <DeleteMe3>Hello</DeleteMe3>;
}
```

Styles load with the component as ordinary CSS. Use a bundler with CSS support
(such as Vite); raw Node.js cannot execute CSS imports. Sass does not need to
be installed separately.

Pass `className` from the component that renders this one, and import the
override there. One class beats the built-in rules. `style` beats both. The
original declarations stay in the CSS.
