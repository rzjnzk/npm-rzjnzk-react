import { readFile, mkdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "esbuild";
import { sassPlugin } from "esbuild-sass-plugin";
import { NodePackageImporter } from "sass";

const packageDir = process.cwd();
const manifest = JSON.parse(await readFile(resolve(packageDir, "package.json"), "utf8"));
const external = [
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
    ...Object.keys(manifest.optionalDependencies ?? {})
];
const outputs = new Map();

for(const format of ["esm", "cjs"])
{
    const result = await build({
        absWorkingDir: packageDir,
        entryPoints: ["src/index.js"],
        outfile: format === "esm" ? "dist/index.js" : "dist/index.cjs",
        bundle: true,
        format,
        target: "es2020",
        jsx: "automatic",
        external,
        plugins: [
            sassPlugin({
                filter: /\.module\.scss$/,
                type: "local-css",
                importers: [new NodePackageImporter(packageDir)]
            }),
            sassPlugin({ filter: /\.scss$/ })
        ],
        write: false
    });

    const css = result.outputFiles.find((file) => file.path.endsWith(".css"));
    for(const file of result.outputFiles)
    {
        let contents = file.text;
        if(css && (file.path.endsWith(".js") || file.path.endsWith(".cjs")))
        {
            const cssImport = format === "esm" ? 'import "./index.css";' : 'require("./index.css");';
            contents = `${cssImport}\n${contents}`;
        }
        if(outputs.has(file.path) && outputs.get(file.path) !== contents)
        {
            throw new Error(`Conflicting build outputs for ${file.path}`);
        }
        outputs.set(file.path, contents);
    }
}

await rm(resolve(packageDir, "dist"), { recursive: true, force: true });
await mkdir(resolve(packageDir, "dist"), { recursive: true });
for(const [path, contents] of outputs)
{
    await writeFile(path, contents);
}
