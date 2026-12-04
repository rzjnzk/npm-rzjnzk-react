import { defineConfig } from "tsup";
import { sassPlugin } from "esbuild-sass-plugin";

export default defineConfig({
    entry: ["src/index.js"],
    format: ["esm", "cjs"],
    target: "es2020",
    clean: true,
    splitting: false,
    external: ["react", "react-dom", "react/jsx-runtime", "@rzjnzk/theme"],
    esbuildOptions(options)
    {
        options.jsx = "automatic";
    },
    esbuildPlugins: [
        sassPlugin({ filter: /\.module\.scss$/, type: "local-css" })
    ],
    // Preserve automatic CSS loading after tsup extracts the SCSS modules.
    banner: ({ format }) => ({
        js: format === "esm" ? 'import "./index.css";' : 'require("./index.css");'
    })
});
