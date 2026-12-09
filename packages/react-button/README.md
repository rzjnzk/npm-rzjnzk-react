# @rzjnzk/react-button

```sh
pnpm add @rzjnzk/react-button react react-dom
```

```jsx
import { Button } from "@rzjnzk/react-button";

export function SaveButton()
{
    return <Button onClick={() => console.log("Saved")}>Save</Button>;
}
```

Styles load with the component. The published CSS contains the colors, type,
and spacing as ordinary declarations. Use a bundler with CSS support (such as
Vite); raw Node.js cannot execute CSS imports. Sass does not need to be
installed separately.

All native button props, `children`, `className`, `style`, and a DOM `ref` are forwarded.
The default `type` is `"button"` to avoid accidental form submissions; use
`type="submit"` when needed. No provider, global store, or CSS reset is required.

Override the button from the component that renders it. Import that CSS there
and pass the class:

```css
.save-button {
    background: #047857;
}
```

```jsx
import "./save-button.css";

<Button className="save-button">Save</Button>
```

One class beats the button's built-in rules. `style` beats both:

```jsx
<Button style={{ backgroundColor: "seagreen" }}>Save</Button>
```

Both the button's rule and the override stay in the built CSS. The browser uses
the override. The original declaration is not removed.
