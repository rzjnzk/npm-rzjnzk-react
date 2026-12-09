# @rzjnzk/deleteme2

```sh
pnpm add @rzjnzk/deleteme2 react react-dom
```

```jsx
import { Deleteme2 } from "@rzjnzk/deleteme2";

export function Example()
{
    return <Deleteme2>Hello</Deleteme2>;
}
```

Styles load with the component as ordinary CSS. Use a bundler with CSS support
(such as Vite); raw Node.js cannot execute CSS imports. Sass does not need to
be installed separately.

Pass `className` from the component that renders this one, and import the
override there. One class beats the built-in rules. `style` beats both. The
original declarations stay in the CSS.
