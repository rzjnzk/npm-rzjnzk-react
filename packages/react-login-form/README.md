# @rzjnzk/react-login-form

```sh
pnpm add @rzjnzk/react-login-form react react-dom
```

```jsx
import { LoginForm } from "@rzjnzk/react-login-form";

<LoginForm onSubmit={(event) => console.log(new FormData(event.currentTarget))} />;
```

Provide `isSubmitting` to disable the submit button while an operation is in
progress, and `errorMessage` to show an accessible error. Native form props,
`className`, and `style` are forwarded to the form element.

Styles load with the component as ordinary CSS. Pass `className` from the
component that renders the form and import the override next to that component.
One class on the form beats the form's own rules. Descendant selectors from
that class, such as `.panel button`, beat the inner control rules. `style`
beats both. The original declarations stay in the CSS.