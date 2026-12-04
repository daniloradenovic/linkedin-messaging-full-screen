## Privacy Policy

*Last updated: December 4, 2026*

This policy covers the LinkedIn Messaging Full Screen browser extension for Chrome and Firefox. It also covers the
tooling in this repository that publishes the extension to the Chrome Web Store and Firefox Add-ons.

### Data collection

The extension does not collect, store or share any personal data or other information. It has no analytics, no
tracking, no cookies and no accounts.

### What the extension does

The extension runs only on `linkedin.com` pages. On LinkedIn's Messaging page it adds styles that make the page use the
whole width and height of the browser window. It reads the structure of the page only to find the elements to
restyle, and only inside your browser.

The extension:

- does not send any data anywhere, and makes no network requests of its own,
- does not read, store or change your messages, contacts or profile,
- does not save anything in your browser, such as in extension storage or cookies,
- does not request any browser permissions beyond running on `linkedin.com`.

Your use of LinkedIn itself is covered by [LinkedIn's privacy policy](https://www.linkedin.com/legal/privacy-policy).

### Publishing tooling

The repository's GitHub Actions workflow uses the Chrome Web Store API and the Firefox Add-ons API to upload new
versions of the extension. Only the extension's author signs in to these APIs, and only with their own developer
account. No data about the extension's users is accessed or collected.

### Changes

Any change to this policy is published in this file, and its history is in the repository.

### Contact

For questions, please open an issue in the
[GitHub repository](https://github.com/daniloradenovic/linkedin-messaging-full-screen/issues).
