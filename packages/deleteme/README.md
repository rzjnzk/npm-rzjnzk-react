# @rzjnzk/deleteme

```sh
pnpm add @rzjnzk/deleteme react react-dom
```

```jsx
import { Deleteme } from "@rzjnzk/deleteme";

export function Example()
{
    return <Deleteme></Deleteme>;
}
```

Styles load with the component as ordinary CSS. Use a bundler with CSS support.

(such as Vite); raw Node.js cannot execute CSS imports. Sass does not need to
be installed separately.

Pass `className` from the component that renders this one, and import the
override there. One class beats the built-in rules. `style` beats both. The
original declarations stay in the CSS.
