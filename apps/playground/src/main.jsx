import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { components } from "virtual:rzjnzk/component-catalog";
import { App } from "./App.jsx";

const route = window.location.pathname.replace(/\/+$/, "") || "/";
const isComponentRoute = components.some((component) => `/${component.directory}` === route);

document.body.style.margin = "0";

if(!isComponentRoute)
{
    await import("./styles.css");
}

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <App />
    </StrictMode>
);
