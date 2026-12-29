# The address changes without Next.js

`?edit=1` says that a card is written and `?settings=…` which pane of the settings is open, so that Back closes the settings and a page that is loaded again is as it was. Both are changed on the page, with nothing to ask the server for.

The way Next.js offers for this is `window.history.pushState` and `replaceState`, which it replaces with functions of its own. In 16.5.3 they do not go together with `router.refresh()`, by which a page follows what was saved ([0009](0009-how-a-card-is-saved.md)). After a parameter has changed, Next.js takes the next answer of the server for that of another page and asks again. If a parameter changes while that lasts, the page never comes: it stands still for good, or is loaded anew. That was found by pressing Edit right after Done and measured by hand: of 24 presses on Edit or on the settings within 0.4 seconds, with answers of ordinary speed and with slow ones, 8 were lost and 7 loaded the whole page. The bug is known as [#102927](https://github.com/vercel/next.js/issues/102927) and [#103902](https://github.com/vercel/next.js/pull/103902) and is not mended in 16.5.3, the newest release.

So the address is changed with the functions of the browser itself, and Next.js is not told. The page goes by a copy of what was changed last, which the parts that need it listen to, and therefore turns at once whatever it is waiting for. Another page has its own address and starts without the copy.

When Next.js has read a page again it writes the address it knows, and where the window has another one it adds a step to the history, so that Back leads from the page to itself: Escape did not close the settings any more. So its two functions are covered by ours, which let through what Next.js keeps with the address and leave the address as it is, as long as it is that of the same page. To put the address back afterwards was tried first and cannot take back the added step.

Back and Forward within a page are kept from Next.js too, as they change nothing but the address. Told of them while a page is read, it loads that page anew: that happened when the settings were opened and closed within half a second after Done. Back to another page it handles as ever.

One thing is left: when a page cannot be read at all, Next.js loads the address it knows, so a card that was being written comes back to be read. Nothing is lost by it, since a page is read again only when all is saved.

Rejected:

- **To wait with the change until the page has been read**: Edit and the settings would open late, and Back, which only the browser presses, could still meet the bug.
- **`router.replace`**, which asks the server at every press and loses the page without a connection.
- **To keep both in the memory of the page only**: Back would not close the settings, and a page loaded again would forget that a card was being written.
- **To read nothing again after Done**: the list, the tree and the shelf would show old names after Back.

When a version of Next.js without the bug is out, its own functions can take over again.
