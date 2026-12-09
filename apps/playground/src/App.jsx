import { components } from "virtual:rzjnzk/component-catalog";

const route = window.location.pathname.replace(/\/+$/, "") || "/";
const selectedComponent = components.find((component) => `/${component.directory}` === route);

export function App()
{
    if(route === "/")
    {
        return (
            <div className="playground-index">
                <main>
                    <p className="eyebrow">@rzjnzk / React components</p>
                    <h1>Components</h1>
                    <p>Select a component to view it.</p>
                    <ul className="component-list">
                        {components.map(({ directory, name }) => (
                            <li key={name}>
                                <a href={`/${directory}`}>{directory}</a>
                            </li>
                        ))}
                    </ul>
                </main>
            </div>
        );
    }

    if(!selectedComponent)
    {
        return (
            <div className="playground-index">
                <main>
                    <p className="eyebrow">@rzjnzk / React components</p>
                    <h1>Component not found</h1>
                    <a href="/">Browse all components</a>
                </main>
            </div>
        );
    }

    const { Component } = selectedComponent;
    return <Component />;
}
