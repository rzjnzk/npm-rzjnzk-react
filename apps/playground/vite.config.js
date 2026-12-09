import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { NodePackageImporter } from "sass-embedded";
import { discoverWorkspacePackages } from "../../scripts/workspace-packages.mjs";

const packagesRoot = fileURLToPath(new URL("../../packages/", import.meta.url));
const componentCatalogId = "virtual:rzjnzk/component-catalog";
const resolvedComponentCatalogId = `\0${componentCatalogId}`;

function workspacePackagesPlugin()
{
    return {
        name: "rzjnzk-workspace-packages",
        resolveId(source)
        {
            if(source === componentCatalogId)
            {
                return resolvedComponentCatalogId;
            }

            const match = source.match(/^@rzjnzk\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/(.+))?$/);
            if(!match)
            {
                return null;
            }

            const packageRoot = join(packagesRoot, match[1]);
            const manifestPath = join(packageRoot, "package.json");
            if(!existsSync(manifestPath))
            {
                return null;
            }

            const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
            if(manifest.name !== `@rzjnzk/${match[1]}`)
            {
                throw new Error(`Package directory ${match[1]} and package.json name do not match`);
            }

            if(match[2] === undefined)
            {
                return resolve(packageRoot, "src/index.js");
            }

            if(match[2] === "styles.css")
            {
                const sourceStyles = resolve(packageRoot, "styles.scss");
                return existsSync(sourceStyles) ? sourceStyles : null;
            }

            return null;
        },
        load(id)
        {
            if(id !== resolvedComponentCatalogId)
            {
                return null;
            }

            const packages = discoverWorkspacePackages(packagesRoot).filter((item) => item.hasDefaultExport);
            const imports = packages.map((item, index) =>
                `import * as package${index} from ${JSON.stringify(item.entryPoint)};`
            );
            const components = packages.map((item, index) =>
                `{ directory: ${JSON.stringify(item.directory)}, name: ${JSON.stringify(item.name)}, Component: package${index}.default }`
            );

            return `${imports.join("\n")}\nexport const components = [${components.join(",")}];`;
        },
        configureServer(server)
        {
            server.watcher.add(packagesRoot);
            server.watcher.on("all", (event, filePath) =>
            {
                const relativePath = filePath.slice(packagesRoot.length + 1);
                const isPackageChange = event === "addDir"
                    || event === "unlinkDir"
                    || (relativePath.split(/[\\/]/).length === 2 && relativePath.endsWith("package.json"))
                    || /\/src\/index\.js$/.test(relativePath);
                if(!isPackageChange)
                {
                    return;
                }

                const module = server.moduleGraph.getModuleById(resolvedComponentCatalogId);
                if(module)
                {
                    server.moduleGraph.invalidateModule(module);
                }
                server.ws.send({ type: "full-reload" });
            });
        }
    };
}

export default defineConfig({
    plugins: [react(), workspacePackagesPlugin()],
    css: {
        preprocessorOptions: {
            scss: {
                importers: [new NodePackageImporter()]
            }
        }
    },
    resolve: {
        dedupe: ["react", "react-dom"]
    }
});
