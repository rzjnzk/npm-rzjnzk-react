import assert from "node:assert/strict";
import { createRequire, registerHooks } from "node:module";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";
import { build } from "esbuild";
import { compileString, NodePackageImporter } from "sass";
import { discoverWorkspacePackages } from "../scripts/workspace-packages.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(new URL("../packages/react-button/package.json", import.meta.url));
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

test("workspace package discovery follows new kebab-case package directories", async () =>
{
    const packagesRoot = await mkdtemp(join(tmpdir(), "rzjnzk-packages-"));
    try
    {
        const packageRoot = join(packagesRoot, "alert-dialog");
        await mkdir(join(packageRoot, "src"), { recursive: true });
        await writeFile(join(packageRoot, "package.json"), JSON.stringify({ name: "@rzjnzk/alert-dialog" }));
        await writeFile(join(packageRoot, "src/index.js"), "export default function AlertDialog() {}");

        assert.deepEqual(discoverWorkspacePackages(packagesRoot).map(({ directory, name, hasDefaultExport }) => (
            { directory, name, hasDefaultExport }
        )), [
            { directory: "alert-dialog", name: "@rzjnzk/alert-dialog", hasDefaultExport: true }
        ]);

        await writeFile(join(packageRoot, "package.json"), JSON.stringify({ name: "@rzjnzk/AlertDialog" }));
        assert.throws(() => discoverWorkspacePackages(packagesRoot), /must use the name "@rzjnzk\/alert-dialog"/);
    }
    finally
    {
        await rm(packagesRoot, { recursive: true, force: true });
    }
});

test("theme Sass exports configurable variables and reusable mixins without emitting CSS", () =>
{
    const result = compileString(`
        @use "pkg:@rzjnzk/theme/scss" as theme with (
            $color-primary: #123456,
            $focus-ring-width: 5px
        );
        .example {
            color: theme.$color-primary;
            @include theme.focus-ring;
        }
    `, {
        importers: [new NodePackageImporter(fileURLToPath(new URL("../packages/react-button/", import.meta.url)))]
    });

    assert.match(result.css, /color: #123456/);
    assert.match(result.css, /outline: 5px solid #818cf8/);
    assert.match(result.css, /outline-offset: 3px/);
    assert.doesNotMatch(result.css, /rzjnzk-theme/);
});

for(const format of ["esm", "cjs"])
{
    test(`${format}: Button forwards native props and merges className`, async () =>
    {
        const { Button } = format === "esm"
            ? await import("../packages/react-button/dist/index.js")
            : require("./dist/index.cjs");
        const html = renderToStaticMarkup(createElement(Button, {
            className: "consumer-button",
            disabled: true,
            type: "submit",
            name: "action",
            value: "save",
            "aria-label": "Save document",
            "data-example": "native",
            style: { backgroundColor: "seagreen" }
        }, "Save"));

        assert.match(html, /disabled=""/);
        assert.match(html, /type="submit"/);
        assert.match(html, /name="action"/);
        assert.match(html, /value="save"/);
        assert.match(html, /aria-label="Save document"/);
        assert.match(html, /data-example="native"/);
        assert.match(html, /style="background-color:seagreen"/);
        assert.match(html, /class="\S+ consumer-button"/);
        assert.doesNotMatch(html, /rzjnzk-theme/);
        assert.match(html, />Save<\/button>$/);
        assert.match(renderToStaticMarkup(createElement(Button, null, "Default")), /type="button"/);
    });

    test(`${format}: a consumer import includes the compiled component CSS`, async () =>
    {
        const contents = format === "esm"
            ? 'export { Button } from "@rzjnzk/react-button";'
            : 'module.exports = require("@rzjnzk/react-button");';
        const result = await build({
            absWorkingDir: root,
            stdin: {
                contents,
                resolveDir: `${root}apps/playground`,
                sourcefile: `consumer.${format === "esm" ? "js" : "cjs"}`
            },
            alias: {
                "@rzjnzk/react-button": join(root, "packages/react-button")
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
        assert.match(css, /:where\(/);
        assert.match(css, /background:#4f46e5/);
        assert.match(css, /:hover:not\(:disabled\)/);
        assert.match(css, /:focus-visible/);
        assert.doesNotMatch(css, /--rz-|var\(--/);
        assert.doesNotMatch(css, /:root|@use|@import/);
    });
}
