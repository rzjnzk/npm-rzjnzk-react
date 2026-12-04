# @rzjnzk/button

```sh
pnpm add @rzjnzk/button react react-dom
```

```jsx
import { Button } from "@rzjnzk/button";

export function SaveButton()
{
    return <Button onClick={() => console.log("Saved")}>Save</Button>;
}
```

Styles and theme tokens load automatically. Use a bundler with CSS support
(such as Vite); raw Node.js cannot execute CSS imports.
Neither Sass nor the theme needs to be installed separately.

All native button props, `children`, `className`, `style`, and a DOM `ref` are forwarded.
The default `type` is `"button"` to avoid accidental form submissions; use
`type="submit"` when needed. No provider, global store, or CSS reset is required.

Customize tokens on a class passed to the button:

```css
.save-button {
    --rz-color-primary: #047857;
    --rz-color-primary-hover: #065f46;
    --rz-color-primary-active: #064e3b;
}
```

```jsx
<Button className="save-button">Save</Button>
```

Inline styles take precedence over the component's ordinary stylesheet rules:

```jsx
<Button style={{ backgroundColor: "seagreen", "--rz-radius-md": "0" }}>Save</Button>
```

Class-based overrides follow normal CSS specificity and stylesheet ordering.
