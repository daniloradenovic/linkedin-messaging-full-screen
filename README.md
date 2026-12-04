## LinkedIn Messaging Full Screen
A browser extension to go Full Screen on the LinkedIn Messaging. Useful when reading/writing LinkedIn
messages in the browser on a large screen (Desktop/Laptop).


![Before](docs/img/before.png)
![After](docs/img/after.png)

### Supported browsers
![Firefox](docs/img/firefox-browser-icon.png)
![Google Chrome](docs/img/google-chrome-icon.png)
### Installation
#### Latest release
* Firefox
    * go to homepage of the extension on [Firefox Addons](https://addons.mozilla.org/en-US/firefox/addon/linkedin-messaging-full-screen/) and click **Add to Firefox**
* Chrome
    * go to homepage of the extension on [Chrome Web Store](https://chromewebstore.google.com/detail/linkedin-messaging-full-s/fcmabommedlkihpccnlbfdgedlaonick) and click **Add to Chrome**

#### Development
* Firefox
    * Open menu -> Add-ons (or `Ctrl` + `Shift` + `A`) -> Settings -> Install add-on from file -> Select source directory
* Chrome
    * Type `chrome://extensions/` in the address bar and hit `Enter` -> Load unpacked -> Select source directory


### Building the plugin from source

#### Pre-requisites

The following dependencies with their versions are required to build the plugin.
Prior versions of these dependencies will likely work as well:

- node 20.18.0+
- npm 10.8.2+

To install `node` and all the `npm` modules (including TypeScript),
run the following in terminal (required only the first time):

#### Linux
```
apt-get install -y nodejs npm
npm install
```

#### OS X
```
brew install node
npm install
```

#### Build
To build the plugin, run:
```
npm run build
```
This compiles the TypeScript and creates the following in the `dist` directory:

| File                                         | Purpose                                                       |
|----------------------------------------------|---------------------------------------------------------------|
| `linkedin-messaging-full-screen-chrome.zip`  | package for the Chrome Web Store                              |
| `linkedin-messaging-full-screen-firefox.zip` | package for Firefox Add-ons                                   |
| `linkedin-messaging-full-screen-source.zip`  | source code, which Firefox Add-ons asks for with each version |
| `chrome/`, `firefox/`                        | the same packages unpacked                                    |

`manifest.json` in the root directory contains the settings for both browsers. The build derives each browser's
manifest from it, leaving out what only the other browser understands (see `scripts/package.mjs`).

To check the Firefox package for problems the way Firefox Add-ons does, run `npm run lint` after the build.

### Releasing a new version

Either way below, once the build passes on `master`, the [Build and publish](.github/workflows/build-and-publish.yml)
GitHub Actions workflow submits the new version to the Chrome Web Store and to Firefox Add-ons, where it goes live
after the stores' review.

* **From GitHub:** Actions -> Build and publish -> Run workflow (on `master`) -> pick `patch`, `minor` or `major`.
  The workflow bumps the version in `package.json` and `manifest.json`, commits and tags the bump on `master`, then
  builds and publishes it. Pick `none` to publish the current version without bumping it.
* **Locally:** bump the version, commit and tag it, then push:
  ```
  npm version patch   # or minor, major
  git push --follow-tags
  ```

A push that doesn't change the version only builds. Each store gets a `chrome/vX.Y.Z` or `firefox/vX.Y.Z` tag once
the version is submitted there, so if one store fails, re-running the workflow retries only that store.

The workflow needs these settings under Settings -> Secrets and variables -> Actions:

| Name                                                               | Kind     | Where to get it                                                                                                                             |
|--------------------------------------------------------------------|----------|---------------------------------------------------------------------------------------------------------------------------------------------|
| `CHROME_EXTENSION_ID`                                              | variable | the 32-letter ID of the item in the Chrome Web Store [Developer Dashboard](https://chrome.google.com/webstore/devconsole)                    |
| `CHROME_CLIENT_ID`, `CHROME_CLIENT_SECRET`, `CHROME_REFRESH_TOKEN` | secrets  | a Google Cloud OAuth client with the Chrome Web Store API enabled, see [this guide](https://github.com/fregante/chrome-webstore-upload-keys) |
| `CHROME_PUBLISHER_ID`                                              | secret   | Chrome Web Store [Developer Dashboard](https://chrome.google.com/webstore/devconsole) -> Account                                            |
| `AMO_JWT_ISSUER`, `AMO_JWT_SECRET`                                 | secrets  | Firefox Add-ons [API credentials](https://addons.mozilla.org/en-US/developers/addon/api/key/)                                               |

The Chrome Web Store API can only update an existing item, so the very first version of a new Chrome Web Store item
has to be uploaded by hand in the Developer Dashboard (which assigns the item its ID). If you submit a version by hand,
tag it so that the workflow doesn't submit it again, e.g. `git tag chrome/v1.4.0 && git push origin chrome/v1.4.0`.

The publish jobs run in the `chrome-web-store` and `firefox-add-ons` GitHub environments, so you can require a manual
approval before each release under Settings -> Environments. If `master` is a protected branch, allow GitHub Actions
to push to it, or releasing from GitHub will fail at the version bump.

### Privacy
The extension doesn't collect or send any data, see [PRIVACY.md](PRIVACY.md).
