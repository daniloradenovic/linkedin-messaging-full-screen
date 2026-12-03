// Run by `npm version <major|minor|patch>` (as the "version" lifecycle script) after it bumps package.json:
// copies the new version into manifest.json, which npm then commits and tags together with package.json.

import {readFile, writeFile} from "node:fs/promises"

const manifestPath = new URL("../manifest.json", import.meta.url)
const manifest = JSON.parse(await readFile(manifestPath, "utf8"))
manifest.version = process.env.npm_package_version
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n")
