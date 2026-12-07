import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { NodePackageImporter } from "sass-embedded";

export default defineConfig(({ command }) => ({
    plugins: [react()],
    css: {
        preprocessorOptions: {
            scss: {
                importers: [new NodePackageImporter()]
            }
        }
    },
    resolve: {
        dedupe: ["react", "react-dom"],
        // Develop against source for JSX, SCSS and token HMR; build against dist.
        alias: command === "serve" ? {
            "@rzjnzk/button": fileURLToPath(new URL("../../packages/button/src/index.js", import.meta.url)),
            "@rzjnzk/LoginForm": fileURLToPath(new URL("../../packages/LoginForm/src/index.js", import.meta.url)),
            "@rzjnzk/theme/styles.css": fileURLToPath(new URL("../../packages/theme/styles.scss", import.meta.url))
        } : {}
    }
}));
