# Language and theme in cookies, our own font, browser tests

Until the author chooses, the language follows the browser and the theme follows the system; a browser with neither Russian nor English gets English. A choice is kept in a cookie, so the server sends the right language and theme at once, without a flash of the wrong one. The server sets the cookie, because Safari forgets one set by a script after a week. "As in the browser" and "As in the system" remove it again.

The theme holds for one browser. The language is also kept with the author's account: signing in brings it to another browser and replaces what was chosen there before. Only the very first sign-in takes the browser's choice along, and signing out removes it from the browser. The account remembers the language of the last browser as well, because an assistant has none, and a book it adds needs names for its sections. Another browser that is already signed in keeps its own cookie until the next sign-in; the sections of a book added on the site are always named in the language shown there.

Rejected:

- **The language in the address** (`/ru`, `/en`): helps search engines, which never see a book. Every card would have two addresses, an assistant would have to guess which one to give, and an old bookmark would overrule the author's choice. If public pages ever need it, they can have it alone.
- **Two buttons without an automatic choice**: smaller, but there would be no way back to following the browser.
- **A translation library**: the texts are typed objects, one file per feature and language. The compiler and a test already refuse a missing text.

The font Literata is downloaded by Next.js during the build and served from our own address, so a visitor's browser never contacts Google. A build therefore needs Google Fonts to be reachable.

The browser tests use `@playwright/test`, with `@axe-core/playwright` for accessibility. They run in Chromium and in WebKit, the engine of Safari, on every size and theme the project promises. Vitest's browser mode was rejected, because it tests components rather than pages of a running site. WebKit is close to an iPhone but not the same: gestures still have to be tried on a real one.
