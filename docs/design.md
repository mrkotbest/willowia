# Design

Willowia looks like an open book. The author chose this over a plain workspace with a side panel and over a gallery of full-height portraits, after trying all three as working mockups.

The mockup still grows with the author's remarks. Completing it, with every feature and screen of the first version, is a ticket of its own that comes before the interface is built.

## Layout

- **Shelf**: books as covers, with a place to add one. A cover is a picture or a colour with willow branches.
- **Rail**: sections and boards as bookmarks along the left edge of the book, each list ending with its own "add". Bookmarks across the top were rejected: they leave no convenient place for new sections. On a phone the rail becomes a scrolling row above the page.
- **Section**: portraits in a grid or paper slips, set per section. Characters start with portraits, all others with slips. The section's settings hold its name, this choice and the starting set for new cards.
- **Card**: the section's contents on the left page, the card on the right. The card reads top to bottom: portrait beside name, summary, fields and tags, then texts, then links, then mentions. Fields, tags and texts are separate groups with their own headings, because without them the author could not tell one from another. A side column for links was rejected, because it left the page half empty.
- **Board**: round portraits and paper slips joined by curved threads. It zooms and pans. Plot events run below it, and choosing one shows the links as they stand at that event. A board opens at the latest event.
- Rail and contents can be dragged wider or narrower, and the rail can be hidden.

## Behaviour

- **Editing in place**: any text on a card is edited where it stands and saves itself. A separate edit mode with a form was tried and rejected as awkward.
- **Mentions**: typing `@` lists the cards that fit. An inflected Russian name finds its card and keeps the ending the author typed. Otherwise a character is inserted by first name and any other card by its full name.
- **Card window**: a card opened from a board appears in a window over it, fully editable, so the author never loses her place. Moving to another card leaves a way back.
- **Links on a board**: clicking a caption edits its words and icon there. A link can be made with several cards at once, or among all of them; the card chosen first is the one the links start from. An icon is one of love, break-up, friendship, family, work, feud, secret, magic, question, or none.
- **Synchronising a board**: offers cards that are linked to the board but missing from it, and mentions that have no link yet. The author ticks what to add; mentions between two cards already on the board are ticked in advance. A board can also take in every card of a chosen section by itself.
- **Arranging a board**: one button lays the cards out by their links, and can be undone.
- **Deleting** always offers to take it back.

## Look

- One typeface, Literata, which covers Cyrillic. Controls stay small: the base size runs from 14 to 16 pixels on a computer and is 16 on a phone. A card's column stays about 50rem wide and centred, however large the screen is.
- Willow greens on a near-white page, brass for secondary accents.
- Light and dark themes.
- A board's background is the book's cover, blurred and faded. Sharp willow branches were rejected: they drew the eye away from the cards.
