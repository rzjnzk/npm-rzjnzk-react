import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
    plugins: [react()],
    resolve: {
        dedupe: ["react", "react-dom"],
        // Develop against source for JSX, SCSS and token HMR; build against dist.
        alias: command === "serve" ? {
            "@rzjnzk/button": fileURLToPath(new URL("../../packages/button/src/index.js", import.meta.url)),
            "@rzjnzk/theme/styles.css": fileURLToPath(new URL("../../packages/theme/styles.css", import.meta.url))
        } : {}
    }
}));
