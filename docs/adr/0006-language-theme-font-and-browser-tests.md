# Language and theme in cookies, our own font, browser tests

Until the author chooses, the language follows the browser and the theme is dark; a browser with neither Russian nor English gets English. A choice is kept in a cookie, so the server sends the right language and theme at once, without a flash of the wrong one. The server sets the cookie, because Safari forgets one set by a script after a week. "As in the browser" removes the language again, while "As in the system" is a choice of its own and is kept like the other two.

The theme was to follow the system at first. The maintainer and the author chose the dark one for the first visit, because the look was made for it, and the light one is a click away on the first page.

The theme holds for one browser, and so do the colour, the typeface and the size of the text, since a phone and a large screen ask for different ones. The language is also kept with the author's account: signing in brings it to another browser and replaces what was chosen there before. Only the very first sign-in takes the browser's choice along, and signing out removes it from the browser. The account remembers the language of the last browser as well, because an assistant has none, and a book it adds needs names for its sections. Another browser that is already signed in keeps its own cookie until the next sign-in; the sections of a book added on the site are always named in the language shown there.

The width of the tree, whether it is hidden, and the book the author was in last are kept the same way, for one browser each: a phone and a large screen are used for different things. The server cannot set a cookie while it draws a page, so a book asks for it once its page has arrived. Signing out forgets the last book, because the next person has other ones.

Rejected:

- **The last book set by the proxy**, which sees every request and could set it with the page itself: Next.js hides from it whether a page is entered or only loaded ahead, so opening the menu of books would change the showcase.
- **The language in the address** (`/ru`, `/en`): helps search engines, which never see a book. Every card would have two addresses, an assistant would have to guess which one to give, and an old bookmark would overrule the author's choice. If public pages ever need it, they can have it alone.
- **Two buttons without an automatic choice**: smaller, but there would be no way back to following the browser.
- **A translation library**: the texts are typed objects, one file per feature and language. The compiler and a test already refuse a missing text.

The interface is set in Golos Text. The author's texts are too, unless she chooses Onest or Source Serif 4 for them. All three have Cyrillic, and the browser loads the other two only when they are shown: once chosen, or in the list that offers them. Next.js downloads them during the build and serves them from our own address, so a visitor's browser never contacts Google. A build therefore needs Google Fonts to be reachable.

Rejected: Literata for everything, the first plan. It suits a page of a book, but the author chose the look of a workshop, where small words on buttons and boards have to be read at a glance.

The browser tests use `@playwright/test`, with `@axe-core/playwright` for accessibility. They run in Chromium and in WebKit, the engine of Safari, on every size and theme the project promises. Vitest's browser mode was rejected, because it tests components rather than pages of a running site. WebKit is close to an iPhone but not the same: gestures still have to be tried on a real one.

On a computer both browsers draw one pixel to a point, and the phones keep their own density. Playwright gives its Safari two on a computer, which is four times the pixels, and GitHub draws them without a graphics card: at 2560 pixels a press alone took up to eleven seconds there, while a notice stays for five. What goes wrong only on the dense screen of a Mac is not tested. The tests of the ring around the focus alone keep two in WebKit, because at one its thin line is blended away at the corners and cannot be measured, though it is seen as well as in Chromium.

Measured at 2560 pixels for the tests of the sections and of the trash, each on one computer of GitHub throughout: two pixels to a point took 4.1 and 22 minutes, one took 1.4 and 7. Rejected:

- **A test version of Playwright with a newer WebKit**: 3.4 and 20 minutes by itself, and hardly any gain beside the lower density.
- **Recordings without screenshots**: 3.7 and 21 minutes, and a failure would be harder to understand.
- **Notices that stay until the tests have seen them**: the tests would look at another page than the author has.
