// Packages the extension for the Chrome Web Store and for Firefox Add-ons (AMO).
//
// manifest.json in the repository root is the single source of truth and stays loadable as an unpacked extension
// in both browsers during development. This script derives a manifest for each browser from it, copies the files
// the extension needs next to it and zips the result:
//
//   dist/chrome/                                      unpacked Chrome extension
//   dist/firefox/                                     unpacked Firefox extension
//   dist/linkedin-messaging-full-screen-chrome.zip    upload to the Chrome Web Store
//   dist/linkedin-messaging-full-screen-firefox.zip   upload to Firefox Add-ons
//   dist/linkedin-messaging-full-screen-source.zip    source code, which AMO asks for because the code is compiled
//
// Run it through `npm run build`, which compiles the TypeScript first.

import {cp, mkdir, readFile, rm, writeFile} from "node:fs/promises"
import path from "node:path"
import {fileURLToPath} from "node:url"
import webExt from "web-ext"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")
const name = "linkedin-messaging-full-screen"

// files that make up the extension itself, besides manifest.json
const extensionFiles = [`${name}.js`, "icons"]

// files needed to build the extension from source, as AMO reviewers do: README.md explains how
const sourceFiles = [
    `${name}.ts`, "manifest.json", "icons", "scripts",
    "package.json", "package-lock.json", "tsconfig.json", "README.md",
]

// Keys that only one of the browsers understands. The other browser's store warns about unknown keys.
// Listed per browser: the keys removed from that browser's manifest.
const removedKeys = {
    chrome: ["browser_specific_settings"], // Firefox only: add-on id and other Firefox-specific settings
    firefox: [],
}

const manifest = JSON.parse(await readFile(path.join(root, "manifest.json"), "utf8"))
const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"))

// `npm version` keeps the two in sync (see the "version" script in package.json)
if (manifest.version !== pkg.version) {
    throw new Error(`Version in manifest.json (${manifest.version}) differs from package.json (${pkg.version}). ` +
        `Bump versions with "npm version <major|minor|patch>", which updates both.`)
}

await rm(dist, {recursive: true, force: true})

for (const browser of ["chrome", "firefox"]) {
    const dir = path.join(dist, browser)
    await mkdir(dir, {recursive: true})

    const browserManifest = structuredClone(manifest)
    for (const key of removedKeys[browser]) delete browserManifest[key]
    await writeFile(path.join(dir, "manifest.json"), JSON.stringify(browserManifest, null, 2) + "\n")

    for (const file of extensionFiles) {
        await cp(path.join(root, file), path.join(dir, file), {recursive: true})
    }

    await zip(dir, `${name}-${browser}.zip`)
}

const sourceDir = path.join(dist, "source")
for (const file of sourceFiles) {
    await cp(path.join(root, file), path.join(sourceDir, file), {recursive: true})
}
await zip(sourceDir, `${name}-source.zip`)
await rm(sourceDir, {recursive: true})

console.log(`Packaged version ${manifest.version} in ${path.relative(root, dist)}/`)

async function zip(sourceDir, filename) {
    await webExt.cmd.build(
        {sourceDir, artifactsDir: dist, filename, overwriteDest: true},
        {showReadyMessage: false},
    )
}
