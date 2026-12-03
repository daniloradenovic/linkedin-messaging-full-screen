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

Bump the version in both `package.json` and `manifest.json`, commit and tag it with:
```
npm version patch   # or minor, major
git push
```
Once the build passes on `master`, the [Build and publish](.github/workflows/build-and-publish.yml) GitHub Actions
workflow submits the new version to the Chrome Web Store and to Firefox Add-ons, where it goes live after the stores'
review. A push that doesn't change the version only builds. Each store gets a `chrome/vX.Y.Z` or `firefox/vX.Y.Z`
tag once the version is submitted there, so if one store fails, re-running the workflow retries only that store.

The workflow needs these repository secrets (Settings -> Secrets and variables -> Actions):

| Secret                                                                                        | Where to get it                                                                                                                                                               |
|-----------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `CHROME_CLIENT_ID`, `CHROME_CLIENT_SECRET`, `CHROME_REFRESH_TOKEN`                             | a Google Cloud OAuth client with the Chrome Web Store API enabled, see [this guide](https://github.com/fregante/chrome-webstore-upload-keys)                                    |
| `CHROME_PUBLISHER_ID`                                                                          | Chrome Web Store [Developer Dashboard](https://chrome.google.com/webstore/devconsole) -> Account                                                                               |
| `AMO_JWT_ISSUER`, `AMO_JWT_SECRET`                                                             | Firefox Add-ons [API credentials](https://addons.mozilla.org/en-US/developers/addon/api/key/)                                                                                 |

The publish jobs run in the `chrome-web-store` and `firefox-add-ons` GitHub environments, so you can require a manual
approval before each release under Settings -> Environments.
