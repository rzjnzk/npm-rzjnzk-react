import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

export function discoverWorkspacePackages(packagesRoot)
{
    return readdirSync(packagesRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .flatMap((entry) =>
        {
            const packageRoot = join(packagesRoot, entry.name);
            const manifestPath = join(packageRoot, "package.json");
            if(!existsSync(manifestPath))
            {
                return [];
            }

            const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
            const expectedName = `@rzjnzk/${entry.name}`;
            if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name) || manifest.name !== expectedName)
            {
                throw new Error(`Package ${packageRoot} must use the name "${expectedName}"`);
            }

            const entryPoint = resolve(packageRoot, "src/index.js");
            if(!existsSync(entryPoint))
            {
                throw new Error(`Package ${expectedName} must provide src/index.js`);
            }

            const entryPointSource = readFileSync(entryPoint, "utf8");
            return [{
                directory: entry.name,
                entryPoint,
                hasDefaultExport: /\bexport\s+default\b|\bexport\s*\{[^}]*\bas\s+default\b/s.test(entryPointSource),
                manifest,
                packageRoot,
                name: expectedName
            }];
        })
        .sort((left, right) => left.directory.localeCompare(right.directory));
}
