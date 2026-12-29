# How a card is saved

A card saves itself while the author types, also when the page is closed or loaded again, and two windows do not overwrite each other. `docs/design.md` says what the author sees of it. This is how it works.

**The page keeps two things apart**: the card as the server is known to have it, and what the author has written that the server has not confirmed, part by part: the name, the summary, the heading of a text, its words, and whether it was removed. The page shows the second over the first. A part that returns to what it was needs no saving, and opening a card stores nothing. All this lives beside the pages, not in one of them, so that it outlives the page the author leaves.

**Every part is written on its own.** The operation changes only the parts it is told, so edits to different parts are both kept, and on the same part the later one stays. When a newer state arrives from the server, what the author has written stays as she wrote it and the rest follows the server.

**A card counts its changes.** With each one its `revision` grows. A page that receives a state with a lower number than the one it knows throws it away; otherwise a page that was read a moment before a change would bring the old words back under her hands. When the answer to a change has a number more than one higher than the page knew, something else was written in between, and the page reads the card again, also while the author writes.

**A message without an answer may have arrived.** The server can have written it although the connection broke before it said so. So what was in it is sent again, whatever those parts are by then, until an answer comes; a removal that was taken back meanwhile would otherwise stay on the server unseen. Words that were taken back are the exception, as another computer may have written there since: they go only over words this page knows of, those the server had last and those of every message that was lost or is still on its way, since any of these may be the last that has arrived. Over others the server refuses them, names the texts, and what is there stays. After an answer at last the page reads the card again. After twenty seconds without an answer a message is given up, as one that hangs would hold up all that follow. A message that was refused has not arrived, so nothing of it is sent once it is taken back.

**A message is small enough to outlive the page.** A browser finishes a request after the page is gone only if it was sent with `keepalive`, and holds at most 64 KB of such requests at once, while a text of 100,000 Cyrillic letters is 200 KB. A message of up to 30 KB holds the words of a text whole, so that two fit: the one on its way and the last one. Above that, or when others on their way have left no room, it holds only what was put in the place of what, counted from the beginning and from the end of the text, together with the fingerprints of the words it was made for, numbers worked out from them. Counted like that, one difference fits all the words that may be there after lost messages. Over others the server refuses it, and the page sends the text whole, if it is still there to do so. Words that are brought once more while the message with them is on its way go as a difference too, so as not to go over what another computer has written in between. The browser asks before the page is closed when something could be lost by it: after a failure, while a message is on its way for more than five seconds or was too large to outlive the page, and when what waits is too large for the room that is left, such as a long passage pasted a moment ago.

**A message brings all that is not confirmed.** Two can be on their way at once, when the page is hidden before the first is answered, and then the second brings again what the first does. So an answer settles every message before it, and nothing has to be worked out from the order in which answers come. Each edit has a number, by which an answer is known to be for the words that stand on the page or for older ones.

A test plays a thousand cards with lost messages, lost and late answers, refusals, old pages, steps taken back and a second computer, all drawn by lot, and asks that the last words are on the page and on the server. Before, the page kept one draft and worked out by comparison whose words it saw: the author's, those of another computer, or her own from a lost message. Four reviews in a row found sequences in which that went wrong and words were lost for good.

**A removed text stays in the database**, marked as removed, with its words and its place, so that Undo brings back the same text. Words another window still sends for it are kept with it.

**The site and the server talk through an address of their own**, `/books/:book/cards/:card/changes`, because an action of Next.js cannot be sent with `keepalive` and waits for the one before it.

**Other windows** are told through a `BroadcastChannel` that something was written, and read their page again. A window that was out of sight does the same when it is seen again, which also covers another computer. The page of a card that was loaded again reads it once more at once and again two seconds later, since the last message of the page before it may still have been on its way.

**A page is read again only when nothing on it waits to be saved.** Next.js loads a page anew when it cannot read it, and what is not saved would go with it. For the same reason a window that is seen again first asks the server whether it is there. The setting of Next.js that waits for the connection instead was rejected: it also sends the actions again by itself, and a card could be added twice.

What this does not hold off, and is accepted:

- A message that was given up or overtaken can still reach the server after the one that followed it, and then the words of a moment before stand there. That takes a server that writes the second of two messages first, and costs what was typed in the last two seconds.
- Words typed in a text right after the page was loaded again go over the last ones typed before, if those were still on their way.
- A name, a summary or a heading that was in a lost message goes over what another computer has written there since.
- When words of the author have gone over those of another computer, and no page here had read those, the page may put back what it had read before them.
- When two computers write the same at the same moment and one of them something more, the other hears of it at its next reading.
- WebKit, the engine of Safari, breaks off what a page is reading when another address is entered. Next.js then loads the old page anew in the place of the new one, and the address has to be entered once more. Nothing written is lost by it, and links inside the site are not touched.

An order the server can check, a number for every page and message, would hold off the first two. It is not worth two more columns and a rule in every operation as long as the history of a book ([#26](https://github.com/mrkotbest/willowia/issues/26)) keeps what was there before.

Rejected:

- **One mark for the whole card**, compared at every write: two windows that write in different texts would refuse each other.
- **The words of a card in one column of JSON**: every key would write the whole card, and search and history need the texts one by one.
- **Identifiers made in the browser**, so that a new text could be written before the server knows of it: ADR-0008 lets only the server make them. A new text appears once the server has answered.
- **A revision for each text**, by which a difference knows its words: the page has to guess the number while a message is on its way, and is wrong as soon as anything else is written.
- **Unsaved words in the storage of the browser**: the book would stay on a computer that is not hers, and the page about privacy says that it does not.
- **To take words back from over one lost message after another**, until the server accepts one: an hour without a connection makes hundreds of them, and each would be a refusal.
- **A connection held open for changes from other windows**: a function of Vercel is paid by the time it runs, and one author rarely looks at two computers at once.
