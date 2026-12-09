import { components } from "virtual:rzjnzk/component-catalog";

const route = window.location.pathname.replace(/\/+$/, "") || "/";
const selectedComponent = components.find((component) => `/${component.directory}` === route);

export function App()
{
    if(route === "/")
    {
        return (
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
        );
    }

    if(!selectedComponent)
    {
        return (
            <main>
                <p className="eyebrow">@rzjnzk / React components</p>
                <h1>Component not found</h1>
                <a href="/">Browse all components</a>
            </main>
        );
    }

    const { Component, directory, name } = selectedComponent;
    return (
        <main>
            <p className="eyebrow">@rzjnzk / React components</p>
            <a href="/">All components</a>
            <h1>{directory}</h1>
            <section aria-label={`${directory} preview`}>
                <Component>Example {directory}</Component>
            </section>
            <p className="package-name">{name}</p>
        </main>
    );
}
