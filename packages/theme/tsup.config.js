import { defineConfig } from "tsup";

export default defineConfig({
    entry: ["src/index.js"],
    format: ["esm", "cjs"],
    target: "es2020",
    clean: true,
    splitting: false,
    // tsup extracts CSS; keep it connected to both JavaScript entry points.
    banner: ({ format }) => ({
        js: format === "esm" ? 'import "./index.css";' : 'require("./index.css");'
    })
});
