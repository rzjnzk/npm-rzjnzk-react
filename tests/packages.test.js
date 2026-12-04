import assert from "node:assert/strict";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(new URL("../packages/button/package.json", import.meta.url));
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

// Node renders the component; the bundler tests below separately verify real CSS loading.
const hooks = registerHooks({
    load(url, context, nextLoad)
    {
        if(url.endsWith(".css"))
        {
            return { format: "module", source: "", shortCircuit: true };
        }
        return nextLoad(url, context);
    }
});
after(() => hooks.deregister());

for(const format of ["esm", "cjs"])
{
    test(`${format}: Button forwards native props and merges className`, async () =>
    {
        const { Button } = format === "esm"
            ? await import("../packages/button/dist/index.js")
            : require("./dist/index.cjs");
        const html = renderToStaticMarkup(createElement(Button, {
            className: "consumer-button",
            disabled: true,
            type: "submit",
            name: "action",
            value: "save",
            "aria-label": "Save document",
            "data-example": "native"
        }, "Save"));

        assert.match(html, /disabled=""/);
        assert.match(html, /type="submit"/);
        assert.match(html, /name="action"/);
        assert.match(html, /value="save"/);
        assert.match(html, /aria-label="Save document"/);
        assert.match(html, /data-example="native"/);
        assert.match(html, /class="rzjnzk-theme \S+ consumer-button"/);
        assert.match(html, />Save<\/button>$/);
        assert.match(renderToStaticMarkup(createElement(Button, null, "Default")), /type="button"/);
    });

    test(`${format}: a consumer import includes theme and compiled module CSS`, async () =>
    {
        const contents = format === "esm"
            ? 'export { Button } from "@rzjnzk/button";'
            : 'module.exports = require("@rzjnzk/button");';
        const result = await build({
            absWorkingDir: root,
            stdin: {
                contents,
                resolveDir: `${root}apps/playground`,
                sourcefile: `consumer.${format === "esm" ? "js" : "cjs"}`
            },
            bundle: true,
            format,
            platform: "browser",
            external: ["react", "react-dom", "react/jsx-runtime"],
            treeShaking: true,
            minify: true,
            outfile: `${root}dist-test/consumer.js`,
            write: false
        });
        const css = result.outputFiles.find((file) => file.path.endsWith(".css"))?.text;
        assert.ok(css, "Component import must emit CSS without a separate consumer import");
        assert.match(css, /:where\(\.rzjnzk-theme\)/);
        assert.match(css, /--rz-color-primary:/);
        assert.match(css, /background:var\(--rz-color-primary\)/);
        assert.match(css, /:hover:not\(:disabled\)/);
        assert.match(css, /:focus-visible/);
        assert.doesNotMatch(css, /:root|@use|@import/);

        const tokens = [...css.matchAll(/var\((--rz-[\w-]+)\)/g)].map((match) => match[1]);
        for(const token of tokens)
        {
            assert.ok(css.includes(`${token}:`), `Missing definition for ${token}`);
        }
    });
}
