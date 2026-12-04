import { useRef, useState } from "react";
import { Button } from "@rzjnzk/button";

export function App()
{
    const [count, setCount] = useState(0);
    const [submissions, setSubmissions] = useState(0);
    const buttonRef = useRef(null);

    function handleSubmit(event)
    {
        event.preventDefault();
        setSubmissions((value) => value + 1);
    }

    return (
        <main>
            <p className="eyebrow">@rzjnzk / React components</p>
            <h1>Button playground</h1>
            <p>Edit the component, SCSS module, or theme tokens to see live updates.</p>
            <section aria-labelledby="examples">
                <h2 id="examples">Examples</h2>
                <div className="examples">
                    <Button ref={buttonRef} onClick={() => setCount((value) => value + 1)}>
                        Clicked {count} times
                    </Button>
                    <Button disabled>Disabled</Button>
                    <Button className="custom-button">Custom theme</Button>
                    <Button onClick={() => buttonRef.current.focus()}>Focus first button</Button>
                </div>
            </section>
            <section aria-labelledby="forms">
                <h2 id="forms">Native form behavior</h2>
                <form onSubmit={handleSubmit}>
                    <Button type="submit" name="action" value="save">Submit form</Button>
                    <p role="status">Submitted {submissions} times</p>
                </form>
            </section>
        </main>
    );
}
