# Design

Willowia looks like a modern editor, not like a book. A tree of sections stands on the left, a page on the right. Cards show as portraits or as paper slips, and boards tie cards together with threads. The look is quiet: one accent colour, flat surfaces, thin lines, small shadows.

This document says everything that is settled about how Willowia looks and behaves, so that the application can be built from it alone. Names follow `GLOSSARY.md`. Where a design is not here, the nearest pattern in this document is used; a real choice goes to the maintainer and is written down here.

Components come from shadcn/ui on Base UI, styled with Tailwind CSS. Icons come from lucide-react, boards from React Flow, writing from Tiptap. Where this document names no value for a component, the default of that library stays. All sizes are in pixels with the rem value beside them where it matters: one rem is 16 pixels, and the base font size is left to the browser, so the text size set in the browser counts.

## Foundations

### Colour

There are three **colours** (Willow, Dusk, Berry), each in a **light** and a **dark** theme. The settings offer the theme as Light, Dark and As in the system, and the colour as three round swatches. A first visit is in the dark theme and the Dusk colour. Until the author chooses a language it follows the browser: Russian when the browser says Russian, English otherwise.

The page tells the browser which theme is on, so that scroll bars, fields and menus of the browser follow it. Both choices act at once, without a reload, and "As in the system" follows the system while the page is open.

Every colour is a token. The names are those of shadcn/ui.

| Token | Willow light | Willow dark | Dusk light | Dusk dark | Berry light | Berry dark |
|---|---|---|---|---|---|---|
| `background` | `#ffffff` | `#171c1a` | `#ffffff` | `#141826` | `#ffffff` | `#1b161c` |
| `foreground` | `#17211d` | `#e5ebe8` | `#191e30` | `#eceef6` | `#241b26` | `#ede6ee` |
| `card` | `#ffffff` | `#1d2320` | `#ffffff` | `#1c2133` | `#ffffff` | `#221c23` |
| `popover` | `#ffffff` | `#212825` | `#ffffff` | `#232940` | `#ffffff` | `#2a222b` |
| `primary` | `#1b6549` | `#82cba8` | `#28356a` | `#f0cf6c` | `#7c2a54` | `#e6a0c0` |
| `primary-foreground` | `#ffffff` | `#0c1f17` | `#ffffff` | `#231d08` | `#ffffff` | `#2c0e1c` |
| `muted` | `#edf2ef` | `#2c3632` | `#eceef5` | `#2f3652` | `#f3eef3` | `#382e39` |
| `muted-foreground` | `#5b6963` | `#9aa8a1` | `#5c647b` | `#a2a9c0` | `#6b5f6e` | `#ab9fad` |
| `destructive` | `#b3364a` | `#ef8a98` | `#b3364a` | `#f08f9c` | `#b32f3f` | `#f08f9c` |
| `border` | `#dfe6e2` | `#2b3431` | `#dcdfea` | `#2a3047` | `#e8e0e8` | `#342b35` |
| `input` | `#cdd8d2` | `#3b4743` | `#c8cddd` | `#3c4462` | `#d8ccd8` | `#4a3e4b` |
| `ring` | `#478c70` | `#5fa987` | `#617ac4` | `#8b9bd4` | `#b4688a` | `#c57fa0` |
| `sidebar` | `#f2f5f3` | `#0f1312` | `#f1f3f8` | `#0f1220` | `#f7f4f7` | `#130f14` |
| `sidebar-accent` | `#e2e9e5` | `#1f2624` | `#dfe3ee` | `#20263a` | `#ebe3eb` | `#241d25` |
| `glow` | `#bfe0cf` | `#24493a` | `#f3dd94` | `#3b4675` | `#f0c9dc` | `#5a2b44` |

What each token is for:

| Token | Used for |
|---|---|
| `background` | pages, the showcase on the shelf, the line of events under a board, the panel of a card beside a board |
| `foreground` | text, the ground of tooltips, the lines of the board (blended with `background`, see Board) |
| `card` | slips and captions on a board, the name plates on the start page |
| `popover` | dialogs, menus, popovers, sheets, notices, the bar over a chosen card |
| `primary` | the main button, a chosen item, a link, a mention, the ring on a chosen card, the thread that changes at the chosen event, the filled point on the line of events |
| `primary-foreground` | text and icons on `primary` |
| `muted` | quiet fills: chips and tags, a missing picture, loading shapes, the sample text in the settings, the key caps, the footer of a dialog (at 50 %), a hovered row (at 60 %) |
| `muted-foreground` | second lines, counts, names of fields, hints, the icons beside words in the tree |
| `destructive` | deleting, failure, the icons of love, break-up and feud, the days left in the last three days of the trash |
| `border` | dividing lines, the border of an outline button in the light theme, the border of slips and captions |
| `input` | the border of everything one types into or chooses from; in the dark theme also a fill at 30 % behind fields and outline buttons (50 % on hover) |
| `ring` | focus (see Focus) |
| `sidebar` | the tree, the ground behind the page of a book, the ground of the shelf |
| `sidebar-accent` | the open row of the tree, a hovered row of the tree, the open pane in the settings, a hovered tag |
| `glow` | the lower sky of the start page, the soft corner of an empty portrait |

Other tokens are copies. `secondary` and `accent` are `muted`; the `foreground` tokens of `card`, `popover`, `secondary`, `accent`, `sidebar` and `sidebar-accent` are `foreground`; `sidebar-primary` is `primary`, `sidebar-border` is `border`, `sidebar-ring` is `ring`.

A token used at part strength says so where it is used.

A few colours are not tokens and are the same in both themes: the eight covers (see Own drawings), the three strokes of the start page (`#c98f2b` warm, `#b4688a` cold, `#5f9d80` calm), the faces and the moon.

Text and its ground were measured in all six palettes, and every pair is at least 4.5: `foreground` and `muted-foreground` on `background`, `card`, `popover`, `muted`, `sidebar` and `sidebar-accent`; `primary` on `background` and `sidebar`; `destructive` on `background`, `card` and `popover`; `primary-foreground` on `primary`. The weakest pair is `muted-foreground` on `sidebar-accent` in Dusk light, 4.59. The border of a field (`input`) is a soft line, 1.5 to 1.9 against the page, and a field is also told by its placeholder or label. No state is told by colour alone: a chosen item also has a tick or a heavier weight, a deleted word is struck through, an added one is underlined.

### Type

Two kinds of text.

- **The interface** is set in Golos Text, a variable font with Latin and Cyrillic, in the weights 400, 500 and 600. Headings are 600 with a letter spacing of −0.015 em and balanced lines. Buttons, labels and names in lists are 500.
- **What the author writes and reads** is set in the reading face, which the settings offer as Golos Text (the default), Onest or Source Serif 4, and in the reading size, which is 14, 16, 18 or 20 pixels (16 by default). The reading face and size apply to the texts of a card, read or written, to the words of a change in the history, and to the sample in the settings. Nothing else follows them: names, summaries and fields stay in the interface type.

All three faces have Cyrillic and are served from the site's own address. Only Source Serif 4 has an italic of its own; Golos Text and Onest are slanted by the browser.

| Step | Size | Line | Weight | Used for |
|---|---|---|---|---|
| Display | `clamp(2.25rem, 4.4vw, 3.75rem)` | 1.05 | 600 | the heading of the start page |
| Title | 36 px (2.25 rem) | 40 px; 1.25 for the book's name on the shelf | 600 | the book's name in the showcase, the heading of the refused and missing pages from 640 px |
| Heading | 30 px (1.875 rem) | 36 px; 1.25 for a card's name | 600 | a card's name, read or edited; the heading of the refused and missing pages under 640 px |
| Page heading | `clamp(1.75rem, 8vw, 2.25rem)` | 1.25 | 600 | the heading of the privacy page |
| Lead | 18 px (1.125 rem) | 28 px | 400; 600 for headings | the line under the start heading, the lead of the privacy page, its part headings, "Other books", the name Willowia beside the mark |
| Base | 16 px (1 rem) | 24 px | 600 for headings, 500 for titles of dialogs | the heading of a page in its header, headings of fields, tags, texts, links and mentions, headings of a text, the name of the book in the tree, titles of dialogs and sheets, the body of the privacy page (line 1.625) |
| Interface | 14 px (0.875 rem) | 20 px | 400; 500 for buttons and labels | buttons, menus, lists, tree rows, fields (from 768 px; under it 16 px, so that a phone does not zoom in), the bodies of dialogs and popovers |
| Small | 13 px (0.8125 rem) | 18 px | 400; 500 for counts, key caps, group headings | second lines under names, counts, tags, tooltips, captions on a board and on the start page, footers, group headings in the tree, the clock in the history |
| Reading | 14, 16, 18 or 20 px | 1.625 | 400; 600 for headings of a text | texts |
| Cover title | 13 % of the cover's width | 1.08 | 600 | the name on a cover |
| Initial | 60 px in a tile, 30 px on a board, the size of its row elsewhere | | 600 | the first letter of a card without a picture |

Numbers in counts use tabular figures. A long name is cut with an ellipsis in a row and wraps in a heading; a heading that wraps is balanced.

### Space, shape and depth

The unit is 4 pixels. Steps in use are 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 40, 48 and 64.

**Measures of the layout**, each said once and used by the pages below by name:

| Measure | Value |
|---|---|
| Header | 52 px high, 12 px of padding at the sides, a line below; holds the page's heading |
| Top bar | 64 px high; on the shelf, the start page and the pages for a visitor |
| Page padding | 20 px; 32 px once the area is 576 px wide (on the shelf and the visitor pages, from 640 px of the window) |
| Gap between parts of a page | 32 px; 16 px between the parts of a dialog; 6 px between the rows of fields on a card |
| Tree | 272 px wide; can be dragged between 200 and 420; 288 px as a sheet on a phone |
| Card list | 288 px wide; between 200 and 480 |
| Reading column | at most 768 px, centred |
| Card picture | 176 × 235 px (11 rem wide, 3 : 4) |
| Card panel on a board | 448 px wide; 384 px under 1280 px; the whole page on a phone |
| Trash and sheets | 448 px wide at most, three quarters of the width on a phone |

**Radii** come from one base of 10 px.

| Radius | Used for |
|---|---|
| Small, 6 px | key caps |
| Medium, 8 px | rows in menus, lists and the tree, tooltips, small portraits, loading shapes |
| Base, 10 px | buttons (8 px for those of 28 and 24 px), fields, selects, chips, popovers, menus, the hover card |
| Large, 14 px | dialogs, the page of a book, portrait tiles, slips, board slips, the bar over a card, the zoom panel, a block of the history, an empty note |
| Extra large, 18 px | notices, the showcase on the shelf |
| Full | circles, switches, tags, badges, captions on a board, mention chips |
| 2 px at the spine, 5 px on the open side | a book cover |

**Depth** is small. Surfaces are told apart by a line, not by a shadow.

| Shadow | Value | Used for |
|---|---|---|
| Small | `0 1px 3px 0 rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1)` | the page of a book, slips and captions on a board, the zoom panel, a name plate on the start page |
| Medium | `0 4px 6px -1px rgb(0 0 0 / .1), 0 2px 4px -2px rgb(0 0 0 / .1)` | menus, popovers, the hover card, the bar over a card, a round card on a board, the cover in a dialog |
| Large | `0 10px 15px -3px rgb(0 0 0 / .1), 0 4px 6px -4px rgb(0 0 0 / .1)` | sheets, notices, submenus, the name that follows a dragged thing |
| Cover on the shelf | `0 18px 40px -18px rgb(0 0 0 / .55)` in the showcase, `0 14px 30px -16px rgb(0 0 0 / .5)` for the others | covers |

Every menu, popover, dialog and round card of a board has a ring of 1 px in `foreground` at 10 % around it; a slip has a `border` line. Portraits have an inner ring of the same kind. Behind a dialog or a sheet lies black at 10 % with a blur of 4 px.

### Controls

Every control has a height from this list. A control is never smaller than 24 px in either direction.

| Control | Height | Notes |
|---|---|---|
| Button, field, select, tree button, icon button | 32 px | the usual size; the icon button is a 32 px square |
| Large button | 36 px | the button that opens a book from the showcase |
| Sign in on the start page | 44 px | 28 px of padding at the sides, 16 px text |
| Small button, small icon button | 28 px | in a toolbar, on a card of the grid, the close cross of a dialog |
| Extra small button, icon button, chip | 24 px | removing a chip, clearing a search |
| Menu row | 28 px | |
| Switch | 32 × 18.4 px | the hit area reaches 12 px beyond it at the sides and 8 px above and below |
| Slider | track 4 px, thumb 12 px | the hit area of the thumb reaches 8 px beyond it |
| Tag | 24 px | a count in the tree is 20 px high |

Buttons, by kind:

| Kind | Look |
|---|---|
| **Main** | `primary` with `primary-foreground`, hover at 80 %. One per page, window or dialog, on the right of its row |
| **Outline** | `background` with a `border` line; hover `muted`; in the dark theme `input` at 30 % with an `input` line, hover `input` at 50 % |
| **Quiet** (ghost) | no fill; hover `muted` (at 50 % in the dark theme) |
| **Secondary** | `muted` with `foreground`; hover mixes in 5 % of `foreground`; on a portrait tile |
| **Destructive** | `destructive` text on `destructive` at 10 %, hover 20 % (15 % in the dark theme); used for deleting, standing apart: on the left of a dialog's footer from 640 px, last in a row of settings |
| **Link** | `primary` text, underlined on hover |

A button has 10 px of padding at the sides (8 px on the side of its icon), a gap of 6 px between icon and words and a 16 px icon (14 px in a small button, 12 px in an extra small one). While pressed it moves 1 px down. Disabled, it is at 50 % and does not answer. A button that only opens a menu does not move.

**Fields** have a height of 32 px, a radius of 10 px, an `input` border, 10 px of padding at the sides and 4 px above and below. A text area is at least 64 px high and grows with its text. A field that is wrong shows a `destructive` border and a ring of the same colour at 20 % (40 % in the dark theme). Its label stands above it in the Interface step, weight 500, and what is wrong is said in `destructive` under the fields, above the footer of the dialog.

**Chips and tags.** A tag is a pill 24 px high, `muted`, 13 px text, 10 px of padding; hovered, it takes `sidebar-accent`. A chip that can be removed is 24 px high with a 24 px cross inside it. A badge is 20 px high.

**Choices.** A segmented choice (toggle group) is a row of 32 px buttons with a shared border; the chosen one is `primary` at 12 % with `primary` text. A loose row has the same buttons 4 px apart (without a border for the icons of a link, with an outline for the choice of who in the history). A choice that is always one of several never lets the chosen one be pressed off. Lists of choices are menus of the page, not the browser's own. A yes or a no is a switch. The one tick box stands beside the download of a book, because it only says what the button will take along.

**What a finger changes.** With a coarse pointer, everything that is pressed is at least 40 px high, by its own size or by an invisible area around it. There is no hover, so what shows on hover (row actions, the menu of a tile, the handle of a drag) is always shown, and a hint behind a question mark opens on a press. A thing that can be dragged is picked up after a hold of 350 ms, so that the page can still be scrolled. Hints about keys are not shown. The text of a field is 16 px.

### Breakpoints and the phone

Pages are built for 374, 1180 and 2560 px, in both themes. **A phone** is a window narrower than 768 px, held upright or on its side (a phone on its side is 740 × 360 px). Every dialog fits a window of 374 × 553 and of 740 × 360: its title and its buttons stay in sight and only the middle scrolls.

| Width | What changes |
|---|---|
| under 640 px | The saving note loses its words. The search of a section moves from the header to the top of the page. The board's Arrange and What is missing move into its menu. The settings fill the screen, their list of panes becomes a select and the theme choice shows icons only. A cover choice, a crop and the showcase stack. The summaries under the cards on the start page are hidden. A dialog's buttons stand one under another, the main one first. Page padding at the sides of the shelf and the visitor pages is 20 px instead of 32. The shelf has two columns of covers |
| under 768 px | The tree is a sheet from the left, opened by the button in the header. Row actions and counts are always shown, and so is the menu of a tile. The card panel on a board covers the page. The tree's edge cannot be dragged. The key hint of the search is hidden |
| under 1024 px | The list of cards beside an open card is hidden. In the header only the last crumb shows. The history shows the list or one change, not both. The start page has one column. The shelf has three columns, from 1024 px five |
| under 1280 px | The card panel on a board is 384 px wide instead of 448 |

Areas that hold a list of cards are measured by their own width, not the window's, so that the tree and a card panel are taken into account: 576 px (the page padding grows, portraits go from two columns to three, slips from one to two), 896 px (four columns of portraits, three of slips), 1280 px (six and four), 1760 px (eight and six).

### Movement

Movement answers an action or tells that something is going on. There are no decorations.

| What | Duration | How |
|---|---|---|
| Hover and press of a control | 150 ms | colour only |
| Menus, popovers, hover cards, tooltips, dialogs | 100 ms | fade in with a growth from 95 %, popovers also slide 8 px from their side |
| Backdrop of a dialog | 100 ms | fade; of a sheet 150 ms |
| A sheet | 200 ms | slides 40 px and fades |
| A notice | 500 ms | slides in from below, `cubic-bezier(0.22, 1, 0.36, 1)`; stays 5 seconds |
| The tree being hidden or shown | 200 ms | its width, linear |
| A cover on the shelf under the pointer | 300 ms | rises 4 px |
| The picture of a card under the pointer | 500 ms | grows to 107 % |
| A thread and its caption that do not touch a chosen card | 150 ms | fade to 20 % |
| The view of a board (zoom, whole board, keys) | 300 ms | glides |
| The story of a board, played | 1.8 s per event | |
| The saving circle | 1 s per turn | turns |
| Loading shapes | 2 s | pulse between full and half strength |
| A book moving from the shelf to the showcase and back | 250 ms | the browser's own transition; the cover is the one thing that moves |
| The start page | see Start | |

**With reduced motion**: the willow is drawn once and does not move; the threads and captions of the little story appear at once; a board changes its view and the line of events scrolls at once; a book swaps places without the transition. Fades and slides of menus, dialogs, sheets and notices stay, because they are short and tell what has appeared; so do the saving circle and the loading shapes, which tell that something is going on.

### Focus

Whatever can be reached can be reached with Tab, in the order it is seen, and shows where the focus is. Around a field or a button focus is a ring of 3 px in `ring` at 50 %, outside the element, and its border takes `ring` in full. What has no border of its own, a link, a row, a tile, a cover, has a ring of 2 px in `ring` in full, because at half strength the colour stays under 3 : 1 against the page. A row inside a scrolling list has its ring inside. A card on a board has a ring of 3 px in `ring` in full at a distance of 8 px, with a radius of 16 px.

The first stop of Tab on every page of a book is **Skip to the content**, which leads past the tree to the page's main part. It is invisible until it has the focus; then it stands 8 px from the upper left corner of the window, on `background`, with a radius of 10 px, a large shadow and the ring. When something closes, the focus goes back to what opened it; when what held it is deleted, it goes to the next item of the list, or the previous one, or the button that adds. When the page of a card is reached from inside Willowia, in whatever way, the focus is on its heading, unless something on the page already holds it; a page opened by its address leaves the focus alone. When the browser's Back closes a dialog or a panel, the focus goes the same way as with Escape.

A thing announced only to the eye is also said to a screen reader through a polite live region: the new place of a moved thing ("Anna: 2 of 5"), a notice.

## Pages

Every page and every window a person may want to come back to has an address, so that Back works and a page can be opened in a new tab.

| Address | Page |
|---|---|
| `/` | start |
| `/refused` | a sign-in that was turned away |
| `/missing` and any unknown address | nothing here |
| `/privacy` | privacy |
| `/books` | the shelf |
| `/books/:book` | the book; shows its first section |
| `/books/:book/sections/:id` | a section |
| `/books/:book/cards/:id` | a card, read; with `?edit=1` the same card written |
| `/books/:book/boards/:id` | a board; with `?card=:id` that card stands open beside it, with `&edit=1` written |
| `/books/:book/history` | the history of the book; with `?card=:id` of one card; with `&change=:id` one change open |
| any of the above with `?settings=:pane` | the settings over that page |

Closing the settings leads back to the page they were opened from. A page opened by its address has nothing to go back to, so the address is replaced. The panes are `look`, `assistants`, `profile`, `book`, `sections`, `section.:id`, `boards` and `board.:id`. The search, the trash and the other dialogs have no address of their own; a card open beside a board is part of the address of the board.

### Start

The first page of a visitor. A **sky** fills the window, a **willow** hangs from its top edge, and the content stands in a column of at most 1280 px.

- **Top bar**, 64 px: on the left the mark with the name Willowia, a link to this page; on the right the choice of language (the globe) and of theme (the sun, the moon or the monitor, as chosen). Each is a quiet icon button with a tooltip. The logo and both buttons stand on `background` at 55 % with a blur of 12 px and a radius of 10 px, so that branches never disturb them. The language menu lists Русский, English, As in the browser; the theme menu lists Light, Dark, As in the system, each with its icon; both are radio choices.
- **The heading and the way in**, on the left of two columns (5 : 6, a gap of 64 px) from 1024 px, above the story in one column below it (a gap of 48 px, and 12 % of the window's height of space above). The heading, "The whole world of your novel at hand", is the Display step; under it the lead, "Its people, its events and the links between them, which change as the story goes on.", in the Lead step at 80 % of `foreground`, at most 448 px wide; under it **Sign in**, a large button. Sign-in itself is by invitation, and the pages where an address or a code is typed belong to the sign-in service; Willowia only sends the visitor there and takes them back.
- **The little story**, on the right: four cards and the threads between them, as they stand at one event of a short plot, and under them the line of events. It shows what Willowia is for.
- **Footer**: the year and Willowia, Privacy, Source code (a link to the repository, opening in a new tab). Small step at 75 % of `foreground`; every link is 24 px high.

**The sky** is a vertical gradient from `sky-top` through `sky-low` at 62 % to `background`. In the light theme `sky-top` is `primary` at 13 % over `background`; in the dark theme it is `sidebar` at 82 % over black. `sky-low` is `glow` at 38 % over `background` in both themes. Mixing is done in the Oklab space. The **moon** is a disc in `moon`, which is `#f4dd92` at 62 % over `background` in the light theme and `#f1dfa0` in the dark one, with a glow of `0 0 120px 24px` in the same colour at 45 %.

**The little story** lies in a box of 560 × 460 units with the proportion of 56 : 46, and everything is placed by percentages of it. The moon stands behind it, a disc 96 % of its height, centred.

| Card | Place (x, y) | Name | Summary |
|---|---|---|---|
| Anna | 118, 108 | Anna | Archivist |
| Mark | 440, 150 | Mark | Lighthouse keeper |
| Olga | 330, 372 | Olga | Mark's sister |
| Letter | 96, 330 | Letter | Unsigned |

A card is a face of 56 px in a ring of 3 px in `card` with a medium shadow, and under it a plate in `card` (10 px radius, 8 px by 2 px of padding, small shadow) with the name (Interface step, 500) and the summary (Small step, `muted-foreground`; hidden under 640 px). The block is 128 px wide, centred on its place and lifted by 31 px. The three people are drawn faces (see Own drawings); the letter is a disc in `muted` with a mail icon of 20 px in `primary`.

A thread joins two cards. It is a curve of 2.5 px with round ends whose control point is the middle of the line pushed to the side by 12 % of the line's length (x by the line's height, y by minus its width). The caption lies at the middle of the curve ("not speaking" at 60 % of it from Mark, clear of the caption beside it): a pill in `card`, Small step, 10 px by 2 px of padding, small shadow, never wrapped. Under 640 px it is set in 12 px on a line of 16 with 6 px of padding at the sides, or the longer Russian words would cover one another. The colour of a thread tells its mood: warm `#c98f2b`, cold `#b4688a`, calm `#5f9d80`. A thread is drawn from end to end in 0.7 s (ease-out), its caption fades in over 0.35 s after a wait of 0.3 s. Threads have no arrows.

| Event | Threads |
|---|---|
| The meeting (opens first) | Anna and Mark: friends, warm. Mark and Olga: brother and sister, calm |
| The fire | Anna and Mark: suspects, cold. Mark and Olga: covers for him, warm. Olga and Letter: hides, cold |
| The trial | Anna and Mark: enemies, cold. Mark and Olga: not speaking, cold. Olga and Anna: asks forgiveness, warm. Letter and Anna: evidence, calm |

In Russian: Анна, Архивариус; Марк, Смотритель маяка; Ольга, Сестра Марка; Письмо, Без подписи. The events: Знакомство, Пожар, Суд. The words, in the order above: друзья; брат и сестра; подозревает; выгораживает; прячет; враги; не разговаривают; просит прощения; улика.

The line of events is a group of three radio buttons named **Event**, one point each: a ring of 16 px (2 px border in `muted-foreground` at 50 %), joined to the next by a line of 2 px in `foreground` at 15 %. The chosen point is filled with `primary`, its name is heavier and in full `foreground`; the others are at 75 %. Under the pointer a ring turns `primary`. A name is at most 160 px wide, two lines, balanced; a hint with the full name shows only where the name is cut. The arrow keys choose the previous and the next point.

**The willow** is drawn on a canvas that fills the window behind the page and does not take the pointer. It has two layers of hanging branches, a pale far one and a bold near one. The branches and their leaves are the same on every load, because their random numbers come from a fixed seed.

| | Far layer | Near layer |
|---|---|---|
| Seed | 31 | 77 |
| Gap between roots | 25 px | 38 px |
| Opacity of a branch | 26 % × (0.72 to 1) | 86 % × (0.72 to 1) |
| Size of a leaf | × 0.8 | × 1.05 |

Roots stand along the whole width, each moved by up to half a gap at random. A branch hangs from 14 px above the window and is 12 points joined by 11 equal segments. Its length is the height of the window times a share of 9 % plus up to 14 %; at the sides, beyond 0.8 of half the width of the content (at most 1280 px), up to 20 % to 62 % more, so that the middle stays clear for reading and the sides, where there is only sky, hang low; never shorter than 70 px. A leaf stands every 11 px along the branch from 14 px on, on a random side at an angle of 0.28 to 0.78 radian from the branch, 19 to 32 px long (times the layer's size). A leaf is a pointed shape of two curves from its stalk to its tip, one on each side, their control points at 38 % of the length along and 15 % of the length to the side. The line of a twig is 1.1 px; the colour is `twig`, which is `primary` in the light theme and `primary` at 82 % over `background` in the dark one.

The branches hang by their weight and are carried by the air. The simulation runs in steps of 1/60 s (never catching up on more than a tenth of a second), with a gravity of 1250 px/s², a drag of 1.7 times (0.7 plus the place along the branch divided by 12), four rounds of keeping each segment its length, and a little stiffness (0.1) at every joint. What straightens a joint is taken from its neighbours in full; otherwise the branches begin to swing by themselves.

- **A breeze** blows from the start. It comes up from a calm over 4 seconds, then rises and falls in waves that never quite repeat: a push of up to 42 px/s of one wave and 22 of another, along the width of the window.
- **The pointer** blows. Between two moves at least 20 ms and less than 200 ms apart, it makes a puff at its place, carrying 77 % of its speed (less above 760 px/s). Up to 24 puffs live at once. A puff lives 1.1 s, spreads from 90 px to 220 px, moves on with 45 % of its speed and loses its speed by 160 % per second.
- **A press** is a clap: eight puffs on a ring of 40 px, each flying out as fast as a puff of the pointer can (77 % of 760 px/s).
- **Leaves tear off.** A fast pointer (above 640 px/s) or a press may tear a leaf from the end of a branch that is within 130 px sideways and no more than 200 px above it, with a chance of 5 % each. A torn leaf (at most 40 at once) drifts down at 46 px/s, rocks up to 34 px/s sideways, turns, is at 75 % opacity and leaves the window 40 px below its bottom.
- **Leaves flutter** by themselves, a little, and more where the air moves fast.

The canvas is drawn at the pixel ratio of the screen, at most 2. It follows a change of theme or colour at once. With reduced motion it is drawn once.

### Refused and missing

The same sky, willow, top bar and footer as the start page, and in the middle, in a column, a moon disc of 160 px, a heading (Title step from 640 px, Heading under it), a lead in the Lead step at 80 %, at most 448 px wide, and a button of the size of Sign in (44 px).

| Page | Heading | Lead | Button leads to |
|---|---|---|---|
| Refused | This account has no invitation | Willowia opens by invitation. Try the address the invitation came to. | the start page (Another account) |
| Missing | There is nothing here | The address is mistyped, or the page has been deleted. | the shelf (To the books) |

The refused page is where the sign-in service sends a person who was not invited. Inside an open book, a card, section or board that does not exist shows the same words in the page of the book, as an empty note with a file icon, and the outline button **To the book**, which leads to its first section; the header has "There is nothing here" as its title.

### Privacy

A visitor's page, in the same top bar and footer but without the sky: a reading column with the page padding of the visitor's pages (20 px at the sides, 32 px from 640 px). The heading (Page heading step), a lead in the Lead step in `muted-foreground`, and numbered parts, each with a heading in the Lead step and, 8 px apart, a paragraph, a list with points, or both, of the Base step with a line of 1.625, aligned left, in lines at most 640 px wide. Gaps of 32 px. A link inside a text is underlined all the time, because its colour alone does not tell it from the words around it. The page is a legal text in the order of Article 13 of the GDPR: controller, data processed, purposes and legal bases, Google user data, recipients, transfer to the USA, retention periods, cookies, rights, the right to object, changes. A change to what is kept or who receives it changes the page too, together with the date it is in force from.

### Shelf

A page of its own on a ground of `sidebar`, in a column of at most 1152 px with 20 px at the sides (32 px from 640 px).

- **Top bar**, 64 px: the logo (a link to the shelf) on the left; on the right the trash (a quiet icon button, its name Trash as its title) and the author's round letter, which opens the account menu.
- **The showcase** (see below).
- **Other books**: a heading in the Lead step with, on its right, the outline button **Book** with a plus, which adds a book. The heading is left out while there are no others; the button stays. Under them the covers, two in a row (under 640 px), three (from 640 px), five (from 1024 px), gaps of 24 px across and 32 px down. Under each cover: the name (Interface step, 500, cut at one line), under it how long ago it changed (Small step, `muted-foreground`), and on the right a quiet menu button of 32 px. A cover is a button, labelled "Take “name” from the shelf".
- **Footer**.

**The showcase** holds one book. The rule: it is the book the author was in last, or took from the shelf; until there is such a book, and when the book in it goes to the trash, it is the book changed last. A click on another book puts it into the showcase and does not enter it; the focus goes to the showcase's cover and the page scrolls to its top. Only the double click that follows the first of two clicks is ignored, so that the book that slides under the pointer is not taken too. One enters from the showcase: by its cover, by **Open the book** or by one of the cards in it. The others stand on the shelf in order of their last change, newest first. The showcase is a block of `background` with a ring of 1 px in `border`, a radius of 18 px and 24 px of padding (32 from 640 px); the cover on the left (208 px wide, 240 from 1024 px, a gap of 32 px, 48 from 1024 px), on the right from top to bottom:

1. The name in the Title step, and under it, in the Interface step in `muted-foreground`, "8 cards, last changed 3 days ago". On the right of the name an outline menu button.
2. The first four cards of the book as rows (a 40 px portrait, the name, the summary), in two columns from 1024 px; each leads to the card.
3. **Open the book**, a large main button with an arrow, 16 px of padding.

The cover rises by 4 px when the pointer is over it. Under 640 px the cover (144 px wide) stands centred above the rest and the gaps are 24 px. On a phone the four cards come after **Open the book**, in the order of Tab too, so that the button is within the first 553 px of the page.

**The menu of a book**, on the showcase and on every cover: Name and cover (image icon) puts the book into the showcase and opens the settings over the shelf, with only the pane Name and cover in their list, under the heading Book; closing them leaves one on the shelf, with the focus on the menu button of the showcase; Download the book (download icon) makes the copy; a line; Delete (trash icon, in `destructive`), which sends the book to the shelf's trash and offers Undo; the focus goes to the menu of the book that takes its place in the showcase, for a cover below to the next cover, and on an empty shelf to the button Book.

**The trash of the shelf** opens as a sheet from the right (see Trash). The account menu is the one in Menus.

**Empty shelf**: an empty note with a book icon, "No books yet", "The first one starts with a name.", and the button Book. **Loading**: the shapes of a showcase and five covers.

### The book

A book fills the window. The window is `sidebar` all over: on the left the **tree** is set straight on it, and on the right the **page** lies on it as a block of `background` with the large radius and a small shadow, 8 px away from the window at the top, the right and the bottom. The tree's column has the width of the tree with its 8 px of padding, and the page begins where it ends; when the tree is hidden the page is 8 px from the left edge too. On a phone the page fills the window without margin, radius or shadow, and the tree is a sheet.

**The header** of every page of a book is 52 px high. From the left: the button that hides or shows the tree (a panel-left icon, 32 px, named "Hide or show the list"); the way, as crumbs and a title; the actions of the page on the right. A crumb is a quiet button in `muted-foreground` that leads to the section, with a chevron after it (the chevron is not shown under 640 px). On a section the crumb is its parent section, if it is a subsection; on a card, its section and that section's parent; on the history of a card, the way down to the card. The title is the heading of the page, in the Base step, 600, on a section, a board, the history and a missing page; on a card it is the card's name in the Interface step, 500, which repeats the heading below and is hidden under 640 px. A count stands after the title of a section and a board, in `muted-foreground`.

**Crumbs lead to the section, never back through every card seen**: the way back from a card is its section.

**The tree** has the width and limits in Measures. Its right edge is a vertical separator of 8 px with a line of 2 px that shows on hover and focus and turns `primary` while dragged; the arrow keys move it by 16 px, a double click returns the usual width. The header's button hides or shows the tree; the width and whether it is shown are remembered. Inside, 8 px of padding all round, from top to bottom:

1. **The book**: a quiet button 48 px high with the cover (24 px wide) on its left, the name in the Base step and up-down chevrons on its right. It opens the menu of books: All books (library icon), Name and cover (image icon); a line; the label "Another book" and the other books, each with a cover of 16 px and its name.
2. **Search the book** (a row of 32 px: search icon, the words, and the key cap "Ctrl K" on the right, not shown on a phone), which opens the search.
3. **Sections** and **Boards**, two groups. A group's heading is a row of 32 px: the name in the Small step, 500, in `muted-foreground` with a chevron that turns when the list is folded, and on the right two buttons of 24 px, **plus** ("New section", "New board") and **three dots** (the menu of the group), which stand above the three dots of the rows below. The heading folds its list. Plus turns into an empty line at the end of the list for a name; Enter or leaving the line adds it, an empty name adds nothing, Escape drops it. A new board opens at once, a new section does not.
4. **A row** is 32 px high: the icon of the section (or the waypoints icon of a board) in `muted-foreground`, the name, and on the right the number of cards (Small step; not for boards). The open section, or the section of the open card, is `sidebar-accent` with weight 500; when a book is opened, the first section is the open one. A row has three dots on the right (24 px; shown on hover, focus or while their menu is open on a computer, always on a phone); when they show, the count hides. A subsection is indented by 20 px and stands under its section, which has a fold chevron beside the count while it has subsections. The number of cards of a section includes those of its subsections.
5. **At the bottom**: History (history icon; the open one is lit; a small dot in `primary` stands on it after an assistant has changed the book, until the history of the book is opened; that of one card does not count) and Trash (trash icon), both rows of 32 px; then the account row of 40 px: the author's round letter, the name, and a gear. It opens the account menu upward.

Rows can be dragged, renamed with F2, and moved by the keyboard (see Behaviour and Keyboard). On a phone the tree is a sheet from the left, with its own width in Measures, that closes when a row is chosen.

### Section

The header holds the name and the number of cards, then on the right a field for finding cards of the section (224 px wide, a search icon, a clear cross; under 640 px it stands at the top of the page instead), the order menu (an up-down icon, radio choice of By hand, A to Z, Z to A) and the main button **Card** with a plus, which makes an empty card with the starting fields and texts of the section and opens it written, with the name in focus.

The page scrolls under the header, with the page padding. Cards are shown by the section's look: **portraits** or **slips**. They flow in a grid whose columns depend on the width of the page (see Breakpoints and the phone); gaps are 20 px across and 28 down for portraits, 16 for slips.

- **A portrait**: a tile with the proportion of 4 : 5 and the large radius, an inner ring, the picture cropped as set, or without a picture the first letter of the name at 60 px in `primary` at 55 % on a gradient from `muted` toward `glow` at 45 %. Under it the name (Interface step, 500, one line) and the summary (Small step, `muted-foreground`, one line). Under the pointer the picture grows by 7 %.
- **A slip**: a block with a ring of 1 px in `border`, the large radius and 16 px of padding: the name in the Base step, 500; the summary in the Interface step in `muted-foreground`; and the first text that has words, three lines at most, at 80 % of `foreground`, with mentions shown as plain names. It takes `muted` at 60 % under the pointer. A slip has no picture.
- On both, at the top right, a secondary icon button of 28 px, three dots, which opens the menu of the card. On a computer it shows on hover, on focus, or while its menu is open.

If a section has subsections, after its own cards come those of each subsection in turn, each group under a heading in the Base step that leads to that subsection. A group with no cards is left out. A search hides what does not match and the groups that become empty.

A new section looks like slips; a subsection takes the icon, the look and the starting set of its parent; the first section of a new book, Characters, looks like portraits. With nothing in the section, an empty note shows (see Loading, empty, saving and failing).

### Card

A card is **read** by default. The header holds the crumbs and the title, then on the right the saving note, **Copy as text** (a copy icon; see Copying a card), **More** (three dots, the card's menu), and the outline button **Edit** with a pencil. While writing, that button is the main one, **Done** with a tick. The state is in the address.

From 1024 px the cards of the section stand in a list on the left, with the width in Measures, remembered like that of the tree, and a field for finding among them above, and the open card marked; a card of the list is a link, and can be moved by the arrow keys with Alt and by dragging. The page of the card is on the right, scrolling by itself, in the reading column, centred however large the window, with the page padding.

**Reading**, from top to bottom (a gap of 32 px; what has no content is left out):

1. **The head.** The picture, 176 × 235 px, a radius of 10 px, on the left from 576 px and above the rest below it; a press shows it whole in a dialog. Beside it, 20 px apart: the name in the Heading step with a line of 1.25, and under it the summary in the Base step in `muted-foreground`; the fields as a list of names (`muted-foreground`, at least 96 px wide) and values (a gap of 16 px across and 8 down; the Interface step); the tags as pills, each leading to a search of the book for it.
2. **Texts**, each with its heading in the Base step, 600, and its words in the reading face. Texts without words are not shown.
3. **Links**: the heading, and a row for each link, 8 px of padding and a hover of `muted`: the other card's round portrait of 36 px, its name (Interface step, 500) after an arrow (right when this card is where the link starts, left when it ends here, both ways when mutual), and under the name the words of what the link is now, with the icon of the stage before them (14 px, 20 px of indent when there is none), followed by ", earlier" and the words of each earlier stage, latest first. The words in `muted-foreground`. A row leads to the other card, and where a board is open, over the board.
4. **Mentioned in**: the heading and pills of 32 px with a small portrait of 24 px and the name, one for each card that mentions this one; each leads to that card.

**Writing** is the same page with everything open for change. The picture is always there: 176 × 235 px (centred above the rest where the area is narrower than 576 px) with, over its lower edge on a dark fade, buttons of 32 px: **Add a picture** (or **Replace**; the limits are in its tooltip), **Crop**, **Remove the picture**. A file can be dropped on it. From top to bottom:

1. The name in a field of the Heading step in the heading face, and under it the summary in an ordinary field, 200 letters at most, with the hint "Who or what it is". Enter in the name ends it, a name is at most 120 letters, and a name of spaces only is not a name.
2. **Fields**: the heading with a question mark ("Short facts: age, occupation, place."), a row for each field with a field for the name (40 % wide, at most 144 px, in `muted-foreground`, 60 letters at most) and one for the value (300 letters at most), and a button with a cross that removes it; Enter in a value adds a field; **+ Field** (outline) adds one. The new field has the focus.
3. **Tags**: the heading with a question mark ("Cards with the same tag are found together from any section."), and one field that holds the tags as chips and a place to type the next, which offers the tags already in use in the book, most used first. Enter or a comma adds what is typed, so does leaving the field, and "a, b" typed at once is two tags. Tags that differ only in case are one tag. A tag has 40 letters at most, and so has each tag of a list that is pasted.
4. **Texts**: the heading with a question mark ("Longer descriptions. Type @ and a name to mention a card."); for each text a field for the heading (80 letters), a trash button, and the text itself in a field with a height of at least 88 px and, while it has the focus, a toolbar of 36 px under it (see Writing and mentions); **+ Text** adds one.
5. **Links**: the heading with a question mark ("Who is what to whom, and how it changes as the story goes on. The boards show the same links."), the rows as in reading, each with a pencil button of 32 px that opens that link, and **+ Link** (outline).
6. **Mentioned in**, as in reading.

Removing a field, a text or the picture offers Undo. The card is saved as it is typed (see Saving, and two windows at once).

**The menu of a card** (on a tile, in the header, in the panel on a board): Link with a card (link icon); Show on a board ▸ (waypoints icon; the boards; the card is put on the board if it is not there, and the board opens at it); Move to ▸ (arrows icon; every section, a subsection indented, the current one off); History of changes (history icon); a line; Delete (in `destructive`).

On a phone the page of a card is one column, the picture above the rest, and the way back is the crumb of the section.

**Copying a card** puts plain text on the clipboard, with an empty line between the parts: the name; the summary; the fields as "Name: value", a line each; each text as its heading and its words, without the signs of bold and italic and with mentions as names; "Links", and "- Name: what the link means now" for each; "Tags: a, b". What is empty is left out.

### Board

The header holds the name and the count of cards, then on the right the saving note, **Arrange by links** (a network icon), **What is missing** (an alert icon), the menu **More**, and the main button **Cards** with a plus, which opens the dialog that adds cards to the board. Arrange, What is missing and Save as PNG are off while the board is empty; under 640 px they move into the menu. The menu holds: Arrange by links and What is missing (under 640 px only), Save as PNG (an image icon), Keys and mouse (a keyboard icon, not under a finger); a line; Board settings (a settings icon).

Under the header lie the **ground**, the **cards** and **threads**, the zoom panel and, at the bottom, the **line of events**. A card opens **beside** the board as a panel (see Card panel).

- **The ground** is one of three, chosen for each board in its settings: plain (a grid of dots of 1.5 px every 28 px, in `foreground` at 14 %), the cover of the book, or a picture of the author's. The cover and the picture lie blurred and pale behind everything (a blur of 0 to 60 px, 24 by default; a visibility of 5 to 100 %, 30 by default), cropped as set, drawn larger than the board by twice the blur on every side so that its edges do not fade.
- **A card** is a round card, a circle of 96 px, if its section shows portraits or it has a picture: the picture or the first letter (30 px) in a ring of 3 px in `background` and a medium shadow, with its name under it on `background` at 85 %, in the Interface step, 500, two lines at 176 px at most, centred. Any other card is a **slip** of 168 × 60 px: the section's icon, then the name, two lines at most, on `card` with a border and a small shadow. A card under the pointer gets a ring in `primary` at 35 %; a chosen one, an open one, one being linked from, or one picked for linking has the ring in `primary` in full. A picked card also has a round tick of 24 px at its top right.
- **A thread** is a curve from one card to another, ending 7 px away from their edges. Its control point lies at the middle pushed to the side by a share of the distance between the centres: the first thread between two cards 0.10, the second 0.29 to the other side, the third 0.48 to the first, the fourth 0.67 to the other, and so on, so that threads between the same two cards part. A thread is 1.5 px, in `foreground` at 60 % over `background`. A thread that is not mutual has an arrowhead of 10 px at its end, the same colour, filled. A thread that **changes at the chosen event** is 3 px in `primary`, the arrowhead too.
- **A caption** lies on the middle of the thread: a pill of at least 24 px, at most 224 px wide, in `card` with a border, the Small step in `muted-foreground`, with the icon of the stage (14 px) and its words, two lines at most. One that changes at the chosen event is in `primary`, weight 600, with a border of `primary` at 40 %. When some cards are chosen, threads and captions that do not touch them are at 20 %. A press on a caption opens the panel of the link.
- **Words never get smaller than 12 px on the screen**: the cards keep their places and the board its scale, but names and captions are drawn larger where the scale would take them below 12 px. The name in a slip then takes as many lines as fit in it (one or two), a name under a circle is never wider on the board than 205 px, the room between two cards, and a caption narrows with the scale, down to 150 px, so that neither runs over the cards beside it. A word too long for its line is broken anywhere in it, on the board and in the saved picture alike; what goes past the last line ends in an ellipsis. During a zoom the words scale with the board and take their size 150 ms after it stops. Under a finger a caption is pressed within at least 40 px around its middle; where these areas overlap, the press belongs to the caption whose own pill is under the finger.
- **Zoom panel**, bottom left, 12 px from the edges: a block on `popover` at 90 % with the large radius and three buttons of 32 px: smaller (minus), larger (plus), Whole board (a frame icon). The scale runs from 0.25 to 2. **Whole board** shows every card, never smaller than 0.6 and never larger than 1.1, with 48 px of room at the sides and the top and 72 at the bottom for names. A board opens so, except that one opened by a card (`?card=`) starts at that card at 0.9. At the bottom right the library's own credit of React Flow stays.
- **The line of events** is a strip under the board with a line above it, on `background`: a play button of 32 px on the left (play, pause while playing; "Play the story"), and the events of the Plot as a line of points (see Start for the look of a point; here a point is at least 144 px wide, a name at most 160). The chosen event decides what the board shows: the cards stay, the threads show what each link means from that event on. A board opens at the **latest** event. Chosen by a press, by the arrow keys, by `[` and `]`, or played: every 1.8 seconds the next, and it stops at the last; played at the last event, it starts again from the first, and choosing an event stops it. The line scrolls sideways by the wheel, by dragging with the mouse and by a finger, keeps the chosen point in the middle, and does not take a point when it is let go after a drag. At the first event nothing is marked as changed. A board without events has no line. Notices on a board stand above the line.
- **Opening** a card: a double click opens it beside the board; while a card is open there, one click on another opens that one. When a card is opened or takes the focus from the keyboard, the board glides just enough to show it with 32 px of room. After arranging, the whole board is shown.
- **Choosing** a card by a press marks it. Shift, Control or Command with a press, or a frame dragged with Shift held, chooses several (the frame is `primary` at 8 % with a border at 45 %, and takes every card it touches); Control or Command with A chooses all. Over the chosen cards stands a **bar** (a block on `popover` with the large radius and a medium shadow, 14 px above): for one card Open the card (panel-right icon), for several the count "Chosen: 3"; then Link (link icon) and Take off the board (circle-minus icon). Each says its name in a tooltip; under a finger and below 640 px a short word stands beside the icon instead: Open, Link, Take off. On a phone the bar stands at the top centre of the board, 12 px from its edge, where the words have room and no card is under it.
- **The menu of the right button** on a card (or on the chosen ones): Open the card (Enter; one card only), Open as a page (file icon; one card only), Link with a card (L); a line; Take off the board (Delete). The keys are not shown under a finger. On the ground: New card here ▸ (a section to choose; the card appears at that place and opens written), Add cards (square-stack icon), Arrange by links.
- **Linking** from a card (Link, L, or dragging from the rim of a card — a band of 12 px around it, which shows `primary` at 16 % under the pointer — to another card): the author **chooses cards one after another** and the first card is the one the links start from. While choosing, a strip stands at the top centre (a block on `popover` with the large radius, 12 px from the edges, never wrapping): "Choose who to link with", then "Chosen: 2" once there are some; **Cancel**; and the main button **Next**, off until a card is picked. A second press on a picked card takes it out. Next opens the link dialog with those cards. Cards cannot be moved or chosen in another way meanwhile. With several cards already chosen, Link opens the dialog at once: the first card chosen is the one the links start from, the others are the cards linked to. Dragging from the rim of a card and letting go on another opens the dialog at once, for those two; it draws a dashed thread of 2 px in `primary` while dragged, which catches a card within 105 px.
- A **card dragged** on the ground moves 4 px or more before it begins; where it lands is kept. The arrow keys move the chosen cards by 16 px, 64 px with Shift.
- **Empty board**: an empty note with the waypoints icon, "The board is empty", "Put the first cards on it." and the main button Cards.
- **The board as a picture**: Save as PNG draws the whole board, as of the chosen event, in the colours of the current theme at twice the size (never over 12,000 px on a side), cards with their names, threads with their captions and arrowheads, and the ground, and downloads `Name of the board.png`. It says "The board is saved as a picture", or when it cannot, "The board was not saved. Try again."

**What gets onto a board by itself** is chosen in its settings: a section, and then every card of that section and of its subsections, those that exist and those that will be made, lands on the board, at the first free place, except those that were taken off by hand, which stay off until they are put back.

**Arrange by links** is told under Boards in Behaviour.

### Card panel

A card opened from a board stands **beside** the board, so that nothing is hidden: a panel on the right, with the width in Measures, on `background` with a line on its left; on a phone it covers the page. The focus goes into it when it opens. Its own header of 52 px holds **Close** (a cross) and **Open as a page** on the left, and on the right what the page of a card holds: the saving note, Copy as text, the menu, and Edit or Done. Below, the card as it is read or written, in one column. A press on another card of the board changes the card in the panel; Escape outside a field closes it, and the focus goes back to the card on the board. The panel's menu is the card's menu.

### History

The page of the history is a list and a change, side by side from 1024 px, one at a time below it: the list first, and a press opens a change in its place with a button back to the list. From 1024 px the newest change of the list is open until another is chosen.

- The header says History; for the history of a card its crumbs lead through the section to the card.
- **The list** is 352 px wide, with a line on its right. At the top a choice of who: Everyone, You, and one button for each assistant that has made changes, outline toggle buttons 4 px apart, wrapping onto a new line. Under it the changes, newest first, in groups by day, each with a heading in the Small step, 500, `muted-foreground`: Today, Yesterday, then the day and month. A row: a round avatar of 24 px (the author's letter, or a bot icon for an assistant), the name of the thing, and under it which parts changed (Small step, `muted-foreground`, several joined by commas), and the clock on the right. A change that touches several things says "name and N more". The open row is `muted`, the one being pointed at at 60 %.
- **A change** is shown in the reading column with the page padding: under 1024 px a button back; who (an avatar of 32 px, the name or "You", the day and the clock); then a block for each part (the large radius, a border, 16 px of padding, gaps of 12 px). A block has the name of the thing (a link to the card if it still exists) and the name of the part in `muted-foreground` (see Words), then how it changed:
  - words (a name, a summary, a field, a text): the text **word by word**, what went away struck through on `destructive` at 10 %, what came underlined on `primary` at 10 %, in the reading face; a thin space between a removed and an added word; "empty" in `muted-foreground` for nothing;
  - tags: chips, removed ones struck through in `destructive`, added ones underlined;
  - a picture: **Was** and **Became** side by side, each up to 144 px wide at 4 : 5, a dashed empty frame for none; a cover: the two covers, 96 px wide, without their names; a ground says its kind and strengths in words, and its picture beside;
  - anything else: **Was** and **Became** as lines of words (a section, a look, an icon, yes or no, the stages of a link, the starting set).
  A created or deleted thing has no body: the block says "New card", "Moved to the trash", "Taken back from the trash" and so on.
- **The foot** of the change stays at the bottom of the column, with a line above: the main button **Put it back** (for an added thing **Move to the trash**), and a question mark that says "Only this change goes. Whatever was written later stays." The button is off when every part is already as it was before. After it is pressed the page stays on that change, whose row and detail now say **Put back**, with the button off while it holds; the putting back is a new change at the top of the list, and a notice says "As it was before" and offers Undo.

See History under Behaviour for what a change is and what putting back does. The page of a book without changes shows an empty note.

### Trash

There is one trash for each place: the shelf has one for books, a book has one for the rest. Each opens as a **sheet** from the right of the window, with the width in Measures and a backdrop. The title is Trash (the Base step), under it "Things stay here for 30 days". The sheet has a cross at its top right. A list, newest first, each row 8 px of padding, a radius of 10 px: the icon of the thing (16 px, `muted-foreground`), its name, under it what it is and how long it stays (Small step), and on the right the outline button **Take back**. The note wraps and is not cut.

| Row | Icon | The second line |
|---|---|---|
| A book (the shelf) | book | Book |
| A section | the section's icon | "Section, 3 cards" (those it held, with the cards of its subsections; those deleted on their own have a row of their own) |
| A card | file | the name of its section |
| A board | waypoints | Board |
| A link | link-2 | the words of its last stage, or "Link" |

After the note comes how long it stays: "27 days left"; in the last three days the words are in `destructive`, and for one day or less "disappears tomorrow". The day is taken once when the list opens, so that rows agree with one another. Nothing is emptied by hand; in the night after its 30 days a thing and whatever hung on it goes for good: the subsections and cards of a section, the links and places of a card. Books too.

Taking back says so ("“Name” is back") and does not ask. A card taken back brings its section along, and its parent section if that is in the trash too; the other cards that lay in that section stay in the trash, each with a row of its own, and the notice says "“Name” is back, and so is the section “Section”". A section taken back brings back what it held when it went, the whole of it, and its parent if that is in the trash; if the parent is a subsection and so would make a third level, the section goes to the top. A board and a link return as they were; a link whose cards are gone has no row.

### Search

**Search the book** is a window over the page, opened from the tree's row or with Ctrl K (Command K) anywhere in a book, a third of the window below its top, with no cross. In it a field with a search icon (200 letters at most, "Card, section, word from a text…") and the list under it, at most 26 rem high, and never more than 67 % of the window less 80 px, with groups:

- **Cards**: found by the words typed, up to 30. A row: a portrait of 32 px, the name, a second line that is the summary, or where the words were found ("Appearance: …a piece of the text around the word…", "Tags: …"); on the right the name of its section. With nothing typed it offers the first six cards.
- **Sections and boards** in whose names every typed word begins some word, each with its icon; with nothing typed, all of them.
- **Actions**, found in the same way: New card in “…” for every section, History, Settings.

Letter case does not matter, and in Russian ё is the same as е, here and in every other field that finds. The match is by words, not letters: every typed word has to be found in the card, as the start of a word or inside it, and a longer typed word also matches the other forms of a Russian word. Cards are ranked by where the words were found: in the name, then name and summary together and tags, then fields, then texts, then anywhere in the card. The arrow keys move through the rows (Home and End do too, and the list loops), Enter takes the row, Escape closes the window. A card found leads to its page and the focus goes to its heading. A tag on a card opens this window with the tag typed in. Nothing found says "Nothing found".

### Settings

The settings are one window over whatever page is open, so one can look at the page and change a setting. Its size is in Dialogs; under 640 px it is the whole screen. At the left a list of panes, 208 px wide, on `sidebar`, with a line on its right: groups with a heading in the Small step in `muted-foreground`, and under each the panes as rows of 32 px (an icon, the name; the open one on `sidebar-accent`, weight 500). Under 640 px the list is a select above the pane. At the right the title of the pane (a header of 44 px with a line below; not under 640 px) and the pane scrolling by itself, 24 px at the sides. A cross at the top right.

The groups are **General** (Look, Assistants, Profile) and, when a book is open, **Book** (Name and cover, All sections with each section under it, All boards with each board under it, each one level deeper). From the shelf the settings hold only General; opened by Name and cover of a book they hold only that pane. A name typed in a setting is not lost by Back or Escape; where a pane's thing goes away (a section or a board that was deleted), the pane falls back to the list of its kind.

Every pane is a column of **rows** of one kind: the label on the left (Interface step, a question mark after it when it needs a word), the control on the right, a line between rows, 12 px above and below. A row whose control is wide puts it under the label. Under 640 px the controls fill the width.

| Pane | Rows, in order |
|---|---|
| **Look** | **Language**: a select with Русский, English, As in the browser. **Theme**: a segmented choice of Light, Dark, As in the system, each with its icon (icons only under 640 px). **Colour**: three round swatches of 32 px, each a disc of 20 px in the `primary` of that colour for the current theme, with a tick on the chosen one: Willow, Dusk, Berry. **Typeface of texts**: a select with Golos, Onest and Source Serif, each name set in its own face. **Size of texts**: a slider of four stops (14, 16, 18, 20), 224 px wide together with the number beside it. Under the rows, **a sample** on `muted` (a radius of 10 px, 16 px of padding at the sides and 12 above and below): a sentence in the chosen face and size. Every change acts at once |
| **Assistants** | A lead "An assistant reads and edits your books on your behalf." Then a list of the connected: the name, "Connected 2 days ago", and on the right **Disconnect**, an outline button that first asks (see Dialogs); with none connected, a bordered empty note with the plug icon, "No assistant is connected". Then **Address for connecting**: a question mark that says what to do with the address, the address of the endpoint in a read-only field that selects itself when it is focused, and a button that copies it, the two 320 px wide together ("Copied", or "The browser did not let the address be copied"). |
| **Profile** | **Signed in as**: the round letter of 36 px, the name, and the address of the mail in `muted-foreground`. Then two outline buttons: **Privacy** (a shield icon, leads to the page) and **Sign out** (a log-out icon) |
| **Name and cover** | **Name of the book** (a field of 256 px, at most 120 letters; saved when it is left, on Enter, and when the settings close, by Escape too; emptied or unchanged, it goes back to the old name). **Cover**: under its label, the cover as it will look, eight drawings as radio tiles (48 px wide, 2 : 3, a radius of 3 px, 12 px apart, the chosen one with a ring of 2 px in `primary` 2 px away; choosing one takes the author's picture off the cover), and the author's own picture (see Pictures); a file can be dropped on the cover. **Copy of the book**: a question mark ("The book as it is now, with its texts and pictures. The archive opens without Willowia."), a tick box **Add the trash and the history**, off each time the settings open, and after it the button **Download the book**. **Delete the book** (destructive, 16 px below, at the left) |
| **All sections** | **Order of sections** (a select: By hand, A to Z, Z to A, By number of cards); the sections as buttons of 36 px with their icons, a subsection indented by 24 px, each with a chevron that leads to its pane; **+ New section** (outline), which turns into a field for the name |
| **A section** | **Name**; **Icon**: a segmented choice of seven (people, route, dictionary, notes, places, things, shapes); **Cards are shown as**: Portraits or Slips; **Order of cards** (a select; not for Plot); **Inside the section** (a select: On its own, or a top-level section that can take it; absent when none can, and for a section that has subsections or is Plot); **New cards start with** (a question mark: "Existing cards stay as they are."): two lists, Fields and Texts, each a row of chips of 32 px, each with a cross, and a small field "Add" of 128 px; Enter or leaving it adds, a name already there is not added. Then **Delete the section**, destructive; for Plot it is off, with a question mark that says "Links change at the events of this section, so it cannot be deleted." |
| **All boards** | **Order of boards**; the boards as a list as above; **+ New board** |
| **A board** | **Name**; **Cards added by themselves**: a select (None, or a section) with a question mark ("New cards of the chosen section get onto the board by themselves."); **Background**: Plain, Cover, Your picture; for a picture, its buttons (Replace or Your image, Crop, Remove, and a question mark with the limits); unless plain, a preview of 160 px high with the ground, a slider **Blur** (0 to 60) and one **Visibility** (5 to 100), 224 px wide each; then **Delete the board**, destructive, with a question mark "The cards themselves stay in the book." |

Everything is saved as it is changed. Deleting never asks first and offers Undo; only Disconnect asks. When what is deleted is what is open (a section, the section of the open card, a board), whether from the tree or the settings, the page goes to the first section of the book. After the card of an open page is deleted it goes to the section of that card, and beside a board only the panel closes; after the open book it goes to the shelf. Never is it a page that says nothing is there.

### Loading, empty, saving and failing

**Loading.** What is known stays: the tree (before the code of the book has arrived, an empty room of its width). The rest shows as pale shapes of `muted`, which pulse: for a section a row of header shapes (a square, a line of 128 px, a button of 112 px), then twelve tiles of 4 : 5 with a line of 75 % under each, in the columns of a section; for the shelf a showcase and five covers of 2 : 3. A shape has a radius of 8 px (14 for a tile); the area says "Loading the books" to a screen reader. A written text shows its words themselves, in the same frame and size, while the editor comes, and the editor takes their place. A part of a page that cannot be loaded is replaced by an empty note with an alert icon, "This part of the page did not load", "Loading the page again is usually enough." and the outline button **Load the page again**; the rest of the page goes on.

**Empty notes** are a centred block: an icon of 16 px on a square of 32 px in `muted` (a radius of 10 px), a title in the Interface step, 500, a line in `muted-foreground`, and where there is a next step, a button under them. The title and the line are in Words.

**Saving.** The saving note stands in the header of a card and a board and shows nothing while nothing has changed. It is a circle of 14 px and a word in the Small step, `muted-foreground`:

| State | Note |
|---|---|
| saving | a turning circle, "Saving…" |
| saved | a tick, "Saved" |
| not saved | an alert icon, "Not saved", in `destructive` |

Under 640 px only the icon shows, and it has the word for a screen reader. Settings are kept without a word unless that fails: then the setting goes back to what it was, and a notice says "Not saved".

**Failing.** When saving fails, a strip stands across the top of the page, beside the tree in a book and across the whole window on the shelf, and moves what is below it down so that it covers nothing: a line of `destructive` at 10 % with a bottom line of `destructive` at 30 %, text in `destructive`, an alert icon, "Not saved. What you wrote is still on the page.", and the outline button **Try again**. It stays on every page until everything is saved. Saving is tried again when the connection returns, and the browser asks before the page is closed when something would be lost by it; what a message can still carry away is saved without a word. When the author is signed out, the strip says "You are signed out. What you wrote is still on the page." and has the outline button **Sign in** instead, which opens a window of its own; what waits is saved when she comes back.

**Notices.** A short message appears at the bottom right of the window (centred, 16 px from the edges, under 640 px), at most 384 px wide, on `popover` with a border, a radius of 18 px, a large shadow and 16 px of padding: an icon where it is an error (`destructive`) or a success, the words (Interface step, 500), an outline button of 28 px if there is something to do, and a cross. It stays 5 seconds, up to three are stacked, and it can be swiped away. **After every deletion, move and arrangement it offers Undo**, which puts everything back as it was; it stands for as long as the notice. Undo is for what one has just done; **Take back** is for the trash, **Put it back** for the history. On a board the notices stand above the line of events, but not while a card covers the board on a phone.

## Dialogs, menus and panels

### What they share

**Dialogs** stand in the middle of the window on `popover`, with the large radius, a ring of 1 px, 16 px of padding and 16 px between their parts, in the Interface step. Their width is the window's minus 32 px, up to the width named below. Behind lies the backdrop (black at 10 %, blurred by 4 px). A dialog has a title in the Base step, 500, one line, and where needed a line of explanation in `muted-foreground` under it. At its top right, 8 px from both edges, stands a quiet cross of 28 px named Close. Its **footer** runs across the whole width of the dialog, with a line above it, `muted` at 50 % and 16 px of padding, and holds the buttons on the right, 8 px apart: **Cancel** (outline), then the main button; what deletes stands on the left. Under 640 px the buttons stand one under another across the width, the main one first.

A dialog is closed by Escape, by the cross, by Cancel, and by a press on the backdrop, except that **a press outside never throws away what was typed or chosen**. Enter in a field of a form presses its main button. The focus goes to the first field (where one is named below, to that), is held inside, and goes back to what opened the dialog. Every dialog fits a window of 374 × 553 and of 740 × 360: the title and the footer stay in sight, the middle scrolls.

**A question that cannot be taken back here** uses the alert form of the dialog: 320 px wide (384 from 640 px), no cross, the title and the line left-aligned from 640 px and centred below it, closed only by Cancel and Escape, never by a press outside. Only Disconnect asks. Everything else that deletes does not ask and offers Undo.

**Popovers** (the hint, the panel of a link) are `popover` with a ring of 1 px, a radius of 10 px and a medium shadow, in the Interface step. They open 4 px from what opened them, slide 8 px in, and close by Escape and by a press outside. A **hint** is the sentence behind a question mark (a button of 24 px with an icon of 14 px in `muted-foreground`, which turns `foreground` on hover): it opens above the mark, as wide as its words up to 256 px, with 12 px by 8 px of padding, on hover after 200 ms and by a press or Enter, and it closes when the pointer leaves.

**Menus** are a column of rows of 28 px with 4 px of padding around, a radius of 10 px, the ring, a medium shadow, at least 128 px wide, and 208 px (224 for the rows of the tree and the account) where nothing else is said. A row has 6 px of padding at the sides, an icon of 16 px and its name, 6 px apart; a key on the right in the Small step in `muted-foreground`. The row under the pointer or the focus is `muted`; one that deletes takes `destructive` at 10 % (20 % in the dark theme). A choice (radio) has a tick on its right. A row that deletes is in `destructive` and stands last, after a line. A group has a heading in the Small step, 500, `muted-foreground`. A row that leads to a submenu has a chevron on its right; the submenu opens at the side, with a large shadow. Arrow keys, Home and End, typing a letter, Enter and Escape work as in any menu. A menu opened by the keyboard on a board opens at the card that has the focus.

**Tooltips** name every control that has no words, and repeat the name that a screen reader reads. They show on hover after 350 ms and on focus, on `foreground` with `background` text, in the Small step, a radius of 8 px, 12 px by 6 px of padding, at most 320 px wide, above or below the control, with a small arrow. A hint with a question mark is for what needs a sentence.

**Sheets** slide in from a side, 200 ms, over a backdrop of the same kind, on `popover` with a line on the inner side and a large shadow; their cross is at the top right. They are closed by Escape, the cross and a press outside.

### Dialogs

| Dialog | Width | Holds, in order | Opened by | Ends |
|---|---|---|---|---|
| **New book** | 512 | Title "New book". **Name** (focused; 120 letters). The cover: a preview (144 px wide) with a drop target for a file, the eight drawings as radio tiles of 48 px (none marked while the cover has a picture), and the picture's buttons. Footer: Cancel, **Create** (off until the name has a letter) | **Book** on the shelf, or in the empty shelf | Create makes the book (see Behaviour) and goes into it |
| **Link** | 448 | Title: "New link: Name", or for an existing link "Name and Name", which is also what a link is called in the history and the trash. Under it, in `muted-foreground`, the direction as it is being set: "Name → Name, Name", with ↔ when the link is mutual. A body that scrolls (at most 65 % of the window): **With whom** (a field of chips with a list to find cards, a button **All cards** that ticks every card at once, and unticks them); then one block for each stage: **What connects them** (80 letters; a trash button on every stage but the first), the **icon** (a row of toggle buttons: none, then the nine), **From which event** (a question mark, and a select that lists From the very beginning and the events of the plot); a line between stages; a heading for each stage after the first ("Stage 2"; in Russian «Перемена 1», since there the first stage is not a change); **Stage** (a plus; question mark "A link may change: friends at first, enemies after the fire. Add the event and the new words.") while an event is free; **Mutual** (a switch with a question mark: "“Anna loves Mark” does not mean that Mark loves Anna. Turn this on when both do."); **Link the chosen ones with one another too** (a switch, only with more than one card chosen). The problem, if any, in `destructive`. Footer: **Delete** (destructive, at the left; existing links only), Cancel, **Link** (new) or **Done** (existing) | Link on a card; Link on a board; dragging a thread from one card to another; a pencil on a link; The whole link on the panel of a link; What is missing | Link or Done saves; the dialog is also left by the cross, Cancel and Escape; a press outside does nothing once anything is changed. The first press of the main button checks: at least one card ("Choose cards"), every stage with words or an icon ("Say it in words or choose an icon"), no two stages at one event ("Two stages at one event. Choose another event for one of them.") |
| **Add cards** | 448 | Title "Add cards". The same field of chips with a list of the cards not yet on the board, and **All cards**; or, when none is left, "All cards are on the board already". Footer: Cancel (Close, when none is left), **Add** (off until a card is chosen) | the main button **Cards** on a board, Add cards in the menu of the ground | Add puts the chosen cards on the board; a press outside does nothing once a card is chosen |
| **What is missing** | 448 | Title "What is missing". Two blocks, each shown only when it has rows: **Linked, but not on the board** (a quiet button **Add all** at its right when there are two or more) and **Mentioned, but not linked**. A row: a portrait of 36 px, the name, under it "linked with “Name”" or "mentions “Name”", and on the right an outline icon button of 32 px with a tooltip: **Put on the board** (a plus) or **Link** (a link icon). When nothing is missing: an empty note with a tick, "Nothing is missing", "Every linked card is on the board, and every mention has a link." The body scrolls at 65 % of the window | the alert icon in the board's header | Put on the board acts at once and the row goes; Link closes this dialog and opens the link dialog |
| **Keys and mouse** | 512 | Title "Keys and mouse"; a list of twelve rows, the way in words with the way of the mouse under it in the Small step, and the key caps on the right (see Keyboard) | the menu of a board (not under a finger) | the cross, Escape, a press outside |
| **Crop** | 576 | Title "Crop". On the left the stage (at most 320 px wide, in the proportion of the picture's frame, with the picture moved by dragging, a wheel, or the arrow keys) and under it a zoom slider with a zoom-out and a zoom-in icon at its ends; on the right (below it under 640 px) the same picture shown in every frame it will be seen in, each with its name under it. Footer: Cancel, **Done** | a file chosen or dropped; Crop on a picture | Done keeps what was set; Cancel, the cross and Escape drop it |
| **Picture** | up to 960 | The picture of a card whole, nothing else, in a frame of 8 px; the card's name for a screen reader | the picture on a read card | the cross, Escape, outside |
| **Search the book** | 576 | see Search | the tree, Ctrl K | Escape, outside; a choice |
| **Settings** | 896, at most 640 high or 85 % of the window | see Settings | the account menu, the gear, a menu of a book, a menu of a section or board, a group menu | the cross, Escape, outside |
| **Disconnect** (alert) | 320 / 384 | "Disconnect ChatGPT?" and "It will no longer see your books. It can be connected again from its own side." Footer: Cancel, **Disconnect** (destructive) | Disconnect in Assistants | Disconnect (then the notice "ChatGPT is disconnected"), Cancel, Escape |

The words of the stages in the link dialog and the panel of a link are the same fields.

### The panel of a link

A popover of 320 px, with 16 px of padding and 16 px between its parts, that opens under a caption on a board and changes **what the link means at the event one is looking at**. It holds the same three fields as a stage in the dialog (words, icon, from which event), for the stage the caption shows. When that stage began at an earlier event than the chosen one, and the link has no stage at the chosen one, a button **Changes at “Event”** (an arrows icon; not at the first event) adds an empty stage from that event; the fields then show the new stage, without words or icon. Below, in a row: **Delete** (a trash icon in `destructive`; the link goes to the trash and Undo is offered), **The whole link** (the dialog with all stages, one under another) and, at the right, the main button **Done**. Leaving it by a press outside keeps every stage that is filled in (one that was emptied goes back to what it was, a new one left empty is dropped); Escape drops what was changed here. The focus returns to the caption.

### The hover card of a mention

On a read mention, after a short pause: a card of 256 px on `popover` (10 px radius, ring, medium shadow, 10 px of padding) with the card's portrait (36 px) on the left, its name (500, one line) and its summary (Small step, `muted-foreground`, three lines at most).

### Menus

| Menu | Opened by | Rows, in order |
|---|---|---|
| **Account** (224 px at least) | the round letter on the shelf; the account row of the tree (opens upward) | Settings (gear; the pane Look); Assistants (plug); Theme ▸ (sun; Light, Dark, As in the system, each with its icon, a radio); a line; Sign out (log-out) |
| **Language** (start and privacy pages) | the globe | Русский; English; As in the browser (radio) |
| **Theme** (start and privacy pages) | the icon of the current theme | Light, Dark, As in the system, with icons (radio) |
| **Books** (240 to 320 px) | the book at the top of the tree | All books (library icon); Name and cover (image icon); a line; the label "Another book" and every other book with its small cover |
| **A book** | the three dots of a cover or of the showcase | Name and cover (image); Download the book (download); a line; Delete |
| **A group** (sections, boards) | its three dots | the label Order and the choices By hand, A to Z, Z to A, and for sections By number of cards, each with its icon (up-down arrows, A to Z, Z to A, wide-narrow arrows); a line; "Settings of all sections" / "Settings of all boards" (settings icon) |
| **A section** | its three dots | Rename (pencil, F2); Move up (an arrow, Alt ↑) and Move down (Alt ↓), each off when there is nowhere to go; New subsection (a tree icon) or, on a subsection, Make it a section (a corner arrow); Order of cards ▸ (By hand, A to Z, Z to A; not on Plot); Section settings (settings icon); a line; Delete (not on Plot) |
| **A board** | its three dots | Rename (F2); Move up; Move down; Board settings; a line; Delete |
| **A card** (on a tile, in the header, in the panel) | three dots | see Card |
| **Order** (the header of a section, not of Plot) | the up-down arrows | By hand, A to Z, Z to A |
| **A board's More** | three dots in the header | see Board |
| **A card on a board** (right button, or the menu key) | the card | see Board |
| **The ground of a board** | the right button | see Board |

**Choices** use the same menu look: a select (language, typeface, order, the section a section lies in, the section a board takes in, the event of a stage) is a field of 32 px with a chevron on its right, which opens a list with a tick before the chosen item, as wide as the field; the list opens below it. A field that finds as one types (the cards of a link or of a board, the tags of a card) is a field of chips with a list under it, items 28 px high, the card items with a portrait of 24 px and the section's name on the right in `muted-foreground`.

**The list of cards after an @** is 288 px wide at most, on `popover` like a menu, under the caret, moved into the window by 8 px at least. Each row: a portrait of 24 px, the name, and the name of the section in `muted-foreground` (at most 96 px). At most six rows. The row that is chosen is `muted`. The text keeps the focus; the arrows, Enter and Tab choose, Escape closes this list only.

### Panels that stay

| Panel | Holds | Closes by |
|---|---|---|
| **The tree as a sheet** (a phone) | the tree, 288 px wide, from the left | a row chosen, Escape, a press outside |
| **The trash of the shelf and of a book** | see Trash | the cross, Escape, outside |
| **The card beside a board** | see Card panel | its cross, Escape outside a field, a press on the board's ground that clears the choice does not close it |
| **The bar over chosen cards** | Open the card or the count, Link, Take off the board | choosing nothing, Escape |
| **The strip of linking** | what to do, Cancel, Next | Cancel, Escape, Next |
| **The zoom panel** | smaller, larger, whole board | always there |
| **The strip of failure** | see Loading, empty, saving and failing | everything saved |
| **A notice** | see Notices in Loading, empty, saving and failing | a cross, five seconds, a swipe |

## Behaviour

### Books, sections and cards

- **A new book** takes a name (120 letters at most) and a cover. It starts with four sections, named in the language the interface is in at that moment: **Characters** (the people icon, shown as portraits, new cards start with the fields Age and Occupation and the texts Appearance, Personality, Goal and Secret), **Plot** (the route icon, slips, one text Description), **Terms** (the dictionary icon, slips, Description) and **Notes** (the notes icon, slips, Description), and one board, **Character links**, which takes in the section Characters by itself. Characters and Plot are known by a mark set at creation, never by name, because the author may rename them. The cover of a new book is the next of the eight drawings in turn, counting the books already made.
- **A section** is a name, an icon, a look (portraits or slips), an order for its cards, and a starting set of fields and texts. The author renames, removes and adds sections freely, except that **Plot** always stays and cannot be put inside another section. Its cards are the events of the story, in the order of the story, so its cards are always in the order by hand and a rule is not offered for them. A section may hold **subsections**, one level deep: a section that has subsections cannot be put inside another, and a section put back from the trash under a subsection goes to the top.
- **A card** belongs to one section, and moves to another by the menu (Move to) or by dragging it onto a section in the tree. A card keeps its fields and texts as its own once made: changing a section's starting set leaves cards as they are.
- **A name** (of a book, section, board, card, field, text or tag) has a length limit and is trimmed. A book, a section, a board and a tag need one of more than spaces; a card, a field or a text may stay without, and such a card is shown as "Untitled". A summary is 200 letters at most, a field's name 60, a value 300, a text's heading 80, a tag 40, the words of a stage 80, a text 100,000.

### Writing and mentions

- A text is written where it stands, in a field that looks like any other field and keeps the focus ring while the focus is anywhere in it, toolbar included. It holds paragraphs, **bold**, *italic*, a bulleted list, a numbered list, line breaks and mentions, and nothing else. It is kept as plain Markdown and the usual signs work as they are typed (`**`, `*`, `- `, `1. `, and Ctrl or Command with B and I). What the editor cannot hold (a heading, a quote, code, a table, a rule, strikethrough, the box of a task, a link and the line that defines one, a picture, HTML) is kept as the words it was typed in, sign for sign, and is shown so, inside a list too; reading and saving it any number of times changes nothing in it; a text that cannot be read at all, or is nested more than twenty levels deep, is shown as plain words and can still be edited as plain words, while the rest of the page stays. A text holds 100,000 letters; pasting more says so.
- **The toolbar** is 36 px high and has five buttons of 28 px: Bold, Italic, List, Numbered list, Mention (an at sign, which types an @ after a space). It shows under the text while the field has the focus (its room is always kept, so that nothing jumps); a button that is on is `muted`; pressing it does not take the focus from the text. There is no bar that floats over a selection.
- **A mention** is a card spoken of inside a text. `@` opens the list of cards when it begins a word: at the start of a line, after a space, an opening bracket or quote, or a dash; an `@` glued to a word is part of an address. The list holds six cards at most: first those whose name begins with what has been typed, then those with a word of that kind inside; never the card itself and never one without a name. A typed word matches the other forms of a Russian name: "Анны" finds "Анна". Choosing puts the mention into the text, followed by a space. Its words are the **first name** if the card lies in a section shown as portraits and the **full name** otherwise; if the author typed another form of the beginning of the name, that form stays, and if what was typed is a fragment from the middle, the whole name is written. A mention is stored with the card's identity and the words as written; a closing bracket in the words is dropped, since it would end the mention early.
- A mention is `primary`, weight 500, underlined by a line of 1 px in `primary` at 30 % set 3 px away; it cannot be bold or italic. Read, it is a link to the card with a hover card (see Dialogs); one of a card that is in the trash or gone is plain words. A name of three letters or more typed after @ by hand turns into a mention when the author leaves the writing, if exactly one card's name begins with it. When a card is renamed, mentions that carry its old name (or its old first name) follow the new one; other forms stay. Both happen once, when the writing ends in any way (Done, leaving the card, closing the page), and not at every key: a surname typed anew would otherwise be taken for a part of the first name.
- **Mentioned in** on a card lists the cards whose texts mention it. **What is missing** on a board offers a link for every mention between two cards of the board that has none.
- **Tags** are typed into the chips field; each leads to a search for it.

### Order

Cards, sections and boards each have an order, one of: **By hand**, **A to Z**, **Z to A**, and for sections also **By number of cards**. The order belongs to the list: sections and boards of a book, cards of a section. It is chosen in the menu of the group (or the header of a section) and for each section in its settings. Choosing a rule only changes what is shown; the order by hand is kept and comes back by choosing By hand. Moving anything by hand in a list shown by a rule first takes the order one sees as the hand order, then moves, and the list goes to By hand. The rule for sections is one for the whole book, so such a move takes the order seen on every level, subsections included.

The events of **Plot** are always in the author's order, since that order is the order of the story, and so are its subsections and the events in them: no menu, header or setting offers another for them, and a rule chosen for the sections of the book leaves the subsections of Plot as they are. Moving them, in turn, leaves that rule as it is.

### Dragging

Nothing has a visible handle: a row of the tree, a tile of a section, a row of the list beside a card can be taken by any place on it. Where a thing cannot go, nothing shows.

| Dragged | Dropped on | Result |
|---|---|---|
| a section | the upper or lower half of a section | before or after it, at that level |
| a section | the middle 44 % of a top-level section | inside it, as a subsection (not Plot, not a section with subsections) |
| a board | a board | before or after it |
| a card | a card of the same list | before or after it |
| a card | a section in the tree | the card moves into that section, and the notice "“Card” is now in “Section”" offers Undo |
| a card | a board in the tree | the card is put on that board, the same notice |

- A mouse takes a thing after it has moved 6 px; a finger after a hold of 350 ms, so that the page can still be scrolled. While dragging, the name of the thing follows the pointer in a block of `primary` (a radius of 10 px, 10 px by 4 px of padding, the Interface step, 500, at most 240 px, a large shadow) 12 px away, the cursor is a grip, and text is not selected. The place where it would land shows as a line of 2 px in `primary` (across a list, down between tiles) or as a ring of 2 px in `primary` inside the row for "inside". Escape cancels. The click that ends a drag opens nothing.
- **By keyboard**: with the focus on a row or tile, **Alt with an arrow** swaps it with its neighbour (up and left earlier, down and right later), and the new place is read out ("Anna: 2 of 5"). While a search hides some cards of a section, nothing can be moved, on the page of the section and in the list beside a card alike. In the tree, F2 renames the row. The menu of a row of the tree has the same two steps, for a phone and for whoever does not know the keys.
- A card on a board is moved by dragging it (after 4 px) or by the arrow keys; where it is let go is kept.

### Links and stages

- **A link** joins one card to another, of any sections of the book. It is directed, from the card it starts at to the other, unless the author calls it **mutual**: "Anna loves Mark" does not imply the reverse. Several links may join the same two cards.
- **A stage** says what the link means from a plot event until its next stage, in words (80 letters), by an icon, or both. A link has at least one stage; the first may hold **from the very beginning**. No two stages share an event. Which stage holds **at an event** is the latest one whose event is that one or an earlier one in the story. A stage at an event that is in the trash is not shown and comes back with the event. When the event is gone for good its stage goes with it; a link's last stage stays and then holds from the very beginning. A link whose stages are all at such events is on no board and in no count; on both its cards it stands last among the links, the other card's portrait and name without an arrow, under it "Hidden: its event is in the trash", and no pencil, and the row still leads to the other card. A new stage in the dialog proposes the first event after the link's earliest stage that has no stage of this link yet; when there is none, the button is not shown.
- On a **card** a link shows its latest stage, then the earlier ones, in `muted-foreground`; on a **board** the stage at the chosen event. A thread that changes at the chosen event is drawn heavier and in `primary`, so the board shows what is new at that point of the story; at the first event nothing is marked. Direction is shown on a card by the arrow before the name, on a board by the arrowhead.
- **Making** one: on a card, **Link with a card** opens the dialog with a field of chips to choose one card or many; all cards can be chosen by one button. On a board see Board. The words and icon, the event, the mutual switch and, when several are chosen, whether those are linked among themselves too, are asked in the one dialog.
- **Changing** one: the pencil on a link of a written card, or the caption on a board, which opens its panel and changes what the link means now; **Changes at “Event”** there adds a stage from the chosen event. The whole link shows all stages. **Deleting** a link sends it to the trash (a link whose card goes there goes too).
- Nine icons name the meaning of a link (see Icons). A link may have none.

### Boards

- **A board** holds cards, remembered by their places, and shows the links between them as they are at a chosen event. It does not hold links of its own: a link belongs to its two cards, so a link recorded anywhere, even by an assistant, appears on every board that has both cards, and one card may be on many boards. A board's name is its own; it has a ground and may take in a section by itself.
- **What lands on a board**: cards added through the dialog or What is missing; a card dropped on the board's row in the tree, or put there from its menu (Show on a board); a card made on the board (New card here), at the pointer; and, when the board takes in a section, every card of that section and its subsections as it is made. A card gets the first free place: looking along rows from the upper left of what is there, in steps of 95 px, a place is free when no card is within 215 px of it and no caption of a link lies under it; cards added together follow one another. A row ends at the rightmost card, but not before 700 px from the leftmost; the first card of an empty board stands at 0, 0. When what has the focus goes from a board (a card taken off or deleted, a link deleted), the focus goes to the nearest card, or to the board itself.
- **Take off the board** leaves the card in the book. A card taken off by hand is not taken in again by a section that the board takes in, until it is put back on. A card in the trash keeps its place but is not shown.
- **Arrange by links** puts the linked cards near one another in a layout wider than high, and the cards without links in rows below. It is the same every time for the same cards and links. Linked cards start on a circle of 300 px and move for up to 600 rounds (fewer for a large board, down to 40, so that it stays quick): every two cards push each other away (by 280² divided by their distance), every link pulls its two cards together (by the square of their distance divided by 280), all are pulled gently toward the middle (a quarter of their distance from it), and the largest step shrinks from 40 px to nothing. The layout is then stretched by 1.25 across and 0.85 down, and pushed apart until no two cards overlap in a box of 215 × 190 px (at most 80 passes). Cards without links go below, in rows of at least four, in cells of 215 × 190 px. All places are whole numbers. Arranging is **one change in the history**, "Arrangement", which says how many cards it moved; it can be put back like any other, and the notice offers Undo. Moving cards by hand is not recorded in the history.
- **What is missing** looks for two things: cards linked to a card of the board but not on it, and mentions between cards of the board that have no link. The author chooses what to add.

### Undo

After the author does something that is easy to do by mistake, a notice says so and offers **Undo** for five seconds: deleting a card, section, board, link or book; moving a card into another section, by the menu or by dragging; dropping a card on a board in the tree; taking a card off a board; arranging; removing a field, a text or the picture of a card; putting back from the history. Undo returns exactly the parts that action changed, as putting back does, and leaves the rest. After a deletion it says that the thing is back, in the words of the trash. It is not offered for the usual typing, for moving a card about a board, or for the choices in the settings. Disconnecting an assistant cannot be undone here, so it asks first.

### History

One **change** is one action. When an assistant changes twelve cards in one step, that is one change with twelve parts. A change holds **parts**: one thing that changed in a card, section, board, link or the book, as it was and as it became, or that a thing was made or went to the trash or came back.

| Thing | What is kept |
|---|---|
| Book | its name; its cover (the drawing and the picture) |
| Section | name, icon, look, the section it lies in, the starting set, being in the trash |
| Card | name, summary, section, picture, tags, being in the trash; each field and each text by its own, with its name and words |
| Link | mutual or not, the stages, being in the trash |
| Board | name, the section it takes in, the ground, being in the trash |
| Made | that a card, section, board or link was made |

The order of lists, the places of cards on a board, taking a card off a board, the settings of the author and what is only looked at are not kept. The one exception is arranging a board (see Boards).

- The author's changes to one thing join into one change as long as each follows the last within **five minutes**; a change by an assistant is always its own, and so is one that puts something back. A part that returns to where it began disappears; changes to something made in the same sitting stay with the change that made it.
- Changes are kept for **30 days**, newest first, with who made them (the author, or an assistant by its name) and when.
- **The history of the book** shows everything, including its name and cover and its sections and boards. **The history of a card** shows the changes to that card and to the links it is in, cut to the parts that touch it, and putting back there touches that card only.

**Putting back** returns one change, not the whole card as it once was, because going back to that would drop everything the author wrote after an assistant's mistake. It leaves the rest of the card alone. It is a new change and can be undone.

| What was changed | What putting back does |
|---|---|
| prose (a text, the value of a field, the summary) | merged by words: only this change goes; where a later change touched the same words, the later words stay |
| a list (tags, the starting fields and texts, the stages of a link) | merged item by item in the same way |
| any other single value, the name of a field or a text among them | goes back to what it was; what the change did not touch stays, so putting back the words of a text leaves a later new heading alone |
| a field or a text that was added | is removed |
| a field or text that was removed | comes back at its old place, also when several neighbours were removed at once |
| a thing that was made | goes to the trash (the button says **Move to the trash**) |
| a thing that went to the trash, or came back from it | comes back, or goes there again; its thirty days start from that moment, not from the earlier deletion |
| a section in the trash | comes back together with what is put back into it, by the rule of taking back a card, and the notice says so; where the section's parent may not take it (a third level), it comes back at the top |
| the name of a card | the mentions of it in other texts follow, as for a rename |

The change that putting back makes remembers which one it put back and never joins another sitting. While it holds, the row and the page of the original say **Put back** and its button is off. The history of one card shows only the part of a change that touched that card. Where the change touched other things too, what is put back there is a change of its own, but the original is not marked, because the rest of it still stands.

### Pictures

A picture is chosen with a button or dropped as a file on its frame: on a card, on a cover and on the ground of a board. Under a file held over it, the frame of a card shows "Drop the file here" over a veil of `background` at 80 %, in a ring of 2 px in `primary`; while the file is read, a turning circle. A cover and the preview of a ground only take a ring of 2 px in `ring`, and their button is off while the file is read.

| | |
|---|---|
| **Kinds** | JPEG, PNG, WebP. Another kind is refused: "Only JPEG, PNG and WebP pictures fit" |
| **File** | 10 MB at most: "The file is larger than 10 MB" |
| **Pixels** | more than 50 megapixels is refused before the file is opened, so that a small file cannot grow huge: "The picture is larger than 50 megapixels"; a file that cannot be read says "This file does not open as a picture" |
| **Advised** | a card and a cover: from 800 × 1000 px; a ground: from 2560 × 1440; told in the tooltip of the button and the hint beside it. One whose longest side is under 40 % of what is kept is taken with the notice "The picture is small and may look blurred" |
| **Kept** | reduced so that its longest side is at most 1600 px (card, cover) or 2560 px (ground), and written again as WebP at a quality of 0.86, without what the camera added, such as the place |

**Cropping** comes after choosing: the dialog Crop shows the picture in the shape of its main frame (a card 3 : 4, a cover 2 : 3, a ground 16 : 9) and in every other frame it will be seen in (a card: its own photo at 3 : 4 and the circle on a board; a cover: the cover; a ground: the board), so that one sees how it looks there while moving it. The picture moves under the mouse, a finger or the arrow keys (4 % of the free room a step) and is enlarged by the wheel (8 % a notch, 7 % smaller the other way) or by the slider, from 1 to 4 times. It first stands at 50 % across and 30 % down, as large as the frame. Done keeps it, Cancel drops it: **a chosen file reaches the picture only through Done**. Cropping hides the rest of the picture, it does not cut it; the whole picture stays. Crop on a kept picture opens the same dialog; **Replace** chooses another file; **Remove** takes it away; for the picture of a card a notice offers Undo, while a cover and a ground change at once like any setting. The history shows a picture, as it was and as it became.

Where a card is shown with a picture, the picture comes 7 % closer under the pointer: tiles, rows, the circle on a board, the photo on a card's page. A cover with a picture hides its drawing, the title stands on a fade of black from the bottom half of the cover, and its text is white.

### The copy of a book

**Download the book** (in the settings of the book, and in the menu of a book on the shelf) makes one `.zip` named after the book. By default it holds **the book itself**, without what lies in the trash and without the history, in the pages, the data and the pictures alike. In the settings, before the button, a tick box **Add the trash and the history**, off each time the settings open, adds them; the menu on the shelf gives the book only.

| In the archive | |
|---|---|
| A folder for each section, with subsections' folders inside it | named after the section, with what no file system allows taken out, at most 80 letters, a name that is reserved by a system given an underscore, a repeated name numbered, case ignored |
| In each folder, one page of Markdown for each card | `01 Name.md`, numbered in the order of the section, at least two digits |
| A page | the name as a heading, the summary, the picture, **Fields** as a list of name and value, the tags, each text under its heading (mentions as the names written, bold and italic kept), **Links** as "A → B" or "A ↔ B" with a line for each stage ("From the very beginning", "From «event»" or "Changes at «event»", then the words and the icon's name), and **Mentioned in**. Quiet words stay quiet: `<` and the opening of a picture are escaped, and line breaks in names are folded |
| `pictures/` | every picture once, as it is kept, named by the identity of its card or board, or `cover` |
| `book.json` | the whole book as data |

A picture that cannot be read is left out, and the notice says that the copy lacks pictures. Otherwise: "The book is downloaded", or "The copy of the book could not be made". A cropped picture is packed whole.

### Saving, and two windows at once

- Every change shows on the page at once and is saved after **a pause of half a second** since the last change; however long the typing goes on, what has not been saved is saved at the latest **two seconds** after the first unsaved change. What waits is also written when the page is hidden, left or closed. The note and the strip of failure are in Loading, empty, saving and failing.
- **Two windows of the same author** do not overwrite each other. A window that has written tells the others, and they read again; what the author has touched there and has not saved yet stays as she wrote it, and the rest follows. A window that was out of sight reads again when it is seen again. What is saved is only what was changed, thing by thing: the name of a field or a text and what stands in it are two values, so a heading renamed in one window and the words written in the other both stay. An order made by hand stays too, and what only the other window knows keeps its place in it. In one and the same value, the later write wins. How it is done: `docs/adr/0009-how-a-card-is-saved.md`.

## Keyboard

Everything can be reached and done with the keyboard. Tab goes in the order things are seen. These are the keys beyond that.

**Everywhere**

| Keys | What they do |
|---|---|
| Tab, Shift+Tab | move through everything that can be pressed; the first stop on every page of a book is **Skip to the content** |
| Enter, Space | press the button in focus; Enter follows a link |
| Escape | closes the topmost thing, one at a time: the list of mentions, a menu, a popover, a dialog, a sheet, the card beside a board |
| Arrow keys, Home, End, a letter | move through the rows of a menu, a list, a select, a group of choices |
| Ctrl K, Command K | search the book (inside a book) |

**By page**

| Where | Keys |
|---|---|
| Start | the arrow keys choose the previous or next event of the little story |
| The tree | F2 renames a row. Alt with the up or left arrow moves a section or board earlier, with the down or right arrow later; the new place is read out. In the field for a name: Enter keeps it, Escape gives the old one back or drops a new one |
| The line between two columns (the tree, the list of cards) | the left and right arrows change the width by 16 px; a double click returns it to the usual |
| A section | Alt with an arrow moves the card in focus among the cards, as in the tree |
| A card, read | Tab through links, tags, mentions; Enter follows one |
| A card, written | Enter in the name ends writing in that field. Enter in the value of a field adds another field. Enter or a comma in the field of tags adds a tag. In a text: Ctrl or Command with B for bold and I for italic, the usual Markdown signs, and `@` for a mention, after which the up and down arrows choose a card, Enter or Tab takes it and Escape closes the list. Alt with an arrow moves a card in the list beside it |
| Crop | the arrow keys move the picture by 4 % of its free room; on the slider the arrow keys change the zoom by 0.05 |
| A dialog with a form | Enter presses the main button, Escape cancels |
| Search | the up and down arrows (and Home and End) move through the rows and loop, Enter takes the row, Escape closes |
| History | Tab through the list; Enter opens a change |
| Settings | Tab through the list of panes and the pane; the arrow keys change a slider by a stop |
| The line of events | the arrow keys choose the previous or the next event |

**A board** hears these keys while the board or nothing at all has the focus; fields, menus and dialogs keep their own. They are tied to the place of the key on the keyboard, so they are the same in every language.

| Keys | What they do |
|---|---|
| Tab | to the next card |
| Space | choose or unchoose the card in focus; while linking, pick it |
| Ctrl A, Command A | choose all cards |
| Arrow keys | move the chosen cards (or the one in focus) by 16 px, by 64 px with Shift; with nothing chosen, move the board by 64 px |
| Enter | open the card in focus, or the first chosen; while linking, press Next |
| L | link the chosen cards (or the one in focus) |
| Delete, Backspace | take the chosen cards off the board |
| Escape | cancel linking and clear the choice |
| `+`, numpad `+` | larger |
| `−`, numpad `−` | smaller |
| 0, numpad 0 | whole board |
| `[` and `]` | the previous and the next event |
| the menu key, Shift F10 | the menu of the card in focus |

## Icons

All icons come from lucide-react, drawn with the library's own line of 2 px, in the colour of the text beside them unless said. The usual size is 16 px; a link's icon is 14 px; the question mark of a hint 14 px; the icons inside a small text button 14 px, inside an extra small one 12 px; the envelope on the start page 20 px. A button with an icon and no words has a name for a screen reader and a tooltip with the same words (the column **Alone** says where this happens).

The names are those the code imports. In lucide-react 1.96 a few have a newer canonical name, and the old one stays as an alias: `history` is now `rotate-ccw-clock`, `trash-2` is `trash`, `bold` is `letter-b`, `circle-alert` is `circle-exclamation-point`, `triangle-alert` is `triangle-exclamation-point`, `link-2` is `link-horizontal`, `arrow-down-az` is `arrow-down-a-z`, `arrow-down-za` is `arrow-down-z-a`, and `circle-help` and `loader-2` are `circle-question-mark` and `loader-circle`.

### The meanings of a link

Nine, in this order, with the names in both languages. A link may have none (a crossed circle, `ban`, in the choice). An icon stands before the words of a stage; where a stage has an icon and no words, the icon's name is its words.

| Icon | Russian | English | Colour |
|---|---|---|---|
| `heart`, filled | Любовь | Love | `destructive` |
| `heart-crack` | Разрыв | Break-up | `destructive` |
| `users-round` | Дружба | Friendship | |
| `house` | Семья | Family | |
| `briefcase-business` | Работа | Work | |
| `swords` | Вражда | Feud | `destructive` |
| `lock` | Тайна | Secret | |
| `sparkle` | Магия | Magic | |
| `circle-question-mark` | Вопрос | Question | |

### The icons of sections

| Icon | Russian | English |
|---|---|---|
| `users` | Люди | People |
| `route` | Путь | Route |
| `book-a` | Словарь | Dictionary |
| `sticky-note` | Заметки | Notes |
| `map-pin` | Места | Places |
| `package` | Вещи | Things |
| `shapes` | Фигуры | Shapes |

A new section has `shapes`; Characters has `users`, Plot `route`, Terms `book-a`, Notes `sticky-note`. A board's icon is `waypoints`.

### The icons of the interface

| Icon | Where | Alone |
|---|---|---|
| `panel-left` | hide or show the tree | yes |
| `chevron-right` | crumbs; folds a group or a section (turns a quarter when open); a row that leads on; a submenu | folds only |
| `chevron-down`, `chevron-up` | on selects and fields that find; the scroll arrows of a long list | |
| `chevrons-up-down` | the book at the top of the tree | |
| `arrow-left`, `arrow-right`, `arrow-left-right` | a link's direction on a card (in, out, both); `arrow-left` also To the list in the history, `arrow-right` also on Open the book | |
| `library-big` | All books | |
| `book-open` | Name and cover in the settings; an empty shelf | |
| `book` | a book in the shelf's trash | |
| `search` | the search row of the tree; every field that finds; the search window | |
| `search-x` | nothing found in a section | |
| `history` | History in the tree, in the menu of a card, in the search; an empty history | |
| `trash-2` | Trash (tree, shelf); every Delete; removing a text, a stage, a picture; Move to the trash; an empty trash | the shelf's trash, removing |
| `settings` | the account row of the tree; Settings in the account menu and the search | |
| `settings-2` | settings of a section, a board, a group | |
| `plug` | Assistants (menu, pane, empty note) | |
| `user-round` | the pane Profile | |
| `palette` | the pane Look | |
| `list-tree` | New subsection; the pane All sections | |
| `corner-left-up` | Make it a section | |
| `waypoints` | a board in the tree, in the menu of a card (Show on a board), in the search, in the trash; an empty board | |
| `shield-check` | Privacy in the profile | |
| `log-out` | Sign out | |
| `globe` | the choice of language | yes |
| `sun`, `moon`, `monitor` | Light, Dark, As in the system; the theme menu shows the one in use | yes |
| `plus` | every "add"; the main button of a board and a section; a link on a card; larger on a board | on a board |
| `minus` | smaller on a board | yes |
| `x` | Close; removes a chip, a field, a tag; clears a search | yes |
| `check` | Saved; a ticked row of a menu; the chosen colour; a card picked for a link; Done on a card | |
| `pencil` | Edit; Rename; change a link on a card | on a link |
| `copy` | Copy as text; Copy the address | yes |
| `ellipsis` | the three dots of every menu | yes |
| `download` | Download the book | |
| `image` | Name and cover (menus) | |
| `image-plus`, `image-up` | Your own image; Add or Replace a picture | on a card's picture |
| `image-down` | Save the board as a picture | |
| `crop` | Crop | yes |
| `zoom-in`, `zoom-out` | the ends of the slider in Crop | |
| `undo-2` | Put it back | |
| `arrow-up`, `arrow-down` | Move up, Move down (the menus of a section and a board) | |
| `arrow-right-left` | Move to (the menu of a card); Changes at “Event” | |
| `arrow-up-down` | the order menu; By hand | yes |
| `arrow-down-a-z`, `arrow-down-z-a`, `arrow-down-wide-narrow` | A to Z, Z to A, By number of cards | |
| `link` | Link with a card; Link on a board (bar, menu); a Link in What is missing | on a board |
| `link-2` | a link in the trash | |
| `file-text` | a card in the trash; Open as a page | on a board's panel |
| `panel-right-open` | Open the card | on a board's bar |
| `circle-minus` | Take off the board | on a board's bar |
| `square-stack` | Add cards (the menu of the ground) | |
| `network` | Arrange by links | yes |
| `circle-alert` | What is missing; Not saved (the note and the strip) | the header's button |
| `circle-check` | Nothing is missing; a notice of success | |
| `octagon-x` | a notice of failure, in `destructive` | |
| `triangle-alert` | a part of a page that did not load | |
| `maximize` | Whole board | yes |
| `maximize-2` | The whole link | yes |
| `play`, `pause` | Play the story, Stop | yes |
| `keyboard` | Keys and mouse | |
| `bold`, `italic`, `list`, `list-ordered`, `at-sign` | the toolbar of a text | yes |
| `ban` | no icon for a link | yes |
| `bot` | an assistant's avatar in the history | |
| `mail` | the Letter in the little story | |
| `loader-circle` | Saving (turning); a file being read (turning) | |
| `file-question-mark` | a page that is not in the book | |
| `circle-help` | the question mark of a hint | yes |

## Own drawings

Everything above is lucide-react. These are Willowia's own: the mark, the willow, the covers and the faces of the start page. Each can be drawn again from what follows.

### The mark

Four narrow willow leaves that make a W, or an open book seen from its lower edge. The drawing is 32 × 32 units and uses `currentColor`; where it stands beside the name it is `primary`. Each leaf is a lens between two points, its two curves bending 4.6 units to either side of the middle of the line between them. The points (top, bottom) and strengths:

| Leaf | From | To | Opacity |
|---|---|---|---|
| 1 | 4, 7 | 11, 26 | 1 |
| 2 | 16, 9 | 11, 26 | 0.62 |
| 3 | 16, 9 | 21, 26 | 1 |
| 4 | 28, 7 | 21, 26 | 0.62 |

As paths: `M4 7Q11.82 14.91 11 26Q3.18 18.09 4 7Z`, `M16 9Q17.91 18.8 11 26Q9.09 16.2 16 9Z`, `M16 9Q22.91 16.2 21 26Q14.09 18.8 16 9Z`, `M28 7Q28.82 18.09 21 26Q20.18 14.91 28 7Z`.

The mark stands at 24 px beside the name Willowia (the name in the Lead step, 600, 8 px away), in a link of 36 px that leads to the start page, or to the shelf inside the application.

**The icon of the site** is the mark in white on a rounded square (38 × 38 units, a radius of 9) in the green `#1b6549`, in a view box of `-3 -4 38 41`. It does not follow the author's colour.

### The willow

The willow of the start page is described in Start: two layers of branches of twelve points, hung by their weight and carried by a breeze and by the pointer, with leaves that flutter and tear off.

### The covers

A cover is 2 : 3, with a radius of 2 px at the spine (left) and 5 px on the open side, and a spine shadow, a band 7 % of its width wide from black at 25 % through black at 5 % to nothing. Its name stands near the bottom, 11 % of the width from the sides and 10 % from the bottom, in the Cover title step. Without a picture the name is in the cover's ink; with a picture, white on a fade from black at 75 % up to nothing over the lower half. The drawings fit an area of 300 × 450 units, scaled to fill the cover and kept at the top.

| Drawing | Name | Ground | Ink | What is drawn |
|---|---|---|---|---|
| `willow` | Ива, зелёная / Willow, green | 170° from `#27524a` to `#10271f` at 68 % | `#f1f5ee` | the willow below, leaves `#8fbda6`, moon `#e9efd9` |
| `river` | Ива, синяя / Willow, blue | 170°, `#31457f` to `#151d3c` | `#f0f2fa` | the willow, leaves `#94a8dc`, moon `#f3dd94` |
| `berry` | Ива, ягодная / Willow, berry | 170°, `#743452` to `#331425` | `#faf0f4` | the willow, leaves `#d199b3`, moon `#f7dbe2` |
| `amber` | Ива, янтарная / Willow, amber | 170°, `#9a6a24` to `#452c0e` | `#fdf6e6` | the willow, leaves `#e6bf7c`, moon `#fbeac2` |
| `slate` | Ива, серая / Willow, grey | 170°, `#4a555e` to `#1f262b` | `#f3f5f6` | the willow, leaves `#a3b1bb`, moon `#e6e9ea` |
| `salt` | Маяк / Lighthouse | 180°, `#e6ebe7` to 46 %, then `#bfd0d6` | `#17324a` | a lighthouse and the sea |
| `tram` | Трамвай / Tram | 180°, `#3a2347` to `#1c1226` | `#f8ead0` | a tram at night |
| `garden` | Сад / Garden | `#dfa63f` | `#24361f` | plants on a roof |

**The willow of a cover.** A moon: a disc at (214, 112), radius 46, in the moon colour at 92 %. Thirteen branches in the leaf colour. Numbers come from a generator that starts with a seed and turns it by `state = state × 16807 mod 2147483647`, giving `state ÷ 2147483647` each time. With the seed 11, in turn for branch *i* from 0 to 12: the root `x = 6 + 25 i + 10 r`, the length `110 + 170 r`, the sway `46 (r − 0.5)`. A branch is a twig `M x −10 Q (x + sway) (length ÷ 2) (x + 0.7 sway) length`, 1.1 wide, with leaves along it. The leaves of branch *i* use their own generator with the seed 20 + *i*: for a position *s* along the branch from 0.06 in steps of 11 ÷ length until it reaches 1, the leaf stands at `x + 2 s (1 − s) sway + 0.7 s² sway` across and `s × length` down, turned by a random side (the generator's value above 0.5 is clockwise, so that the tip swings to the left, otherwise counter-clockwise) times `16 + 28 r` degrees, and scaled by `0.8 + 0.5 r`. A leaf is `M0 0 Q3.6 9 0 25 Q−3.6 9 0 0`.

**The lighthouse.** A beam, the triangle (196, 96), (−20, 40), (−20, 150), `#f2cf63` at 85 %. The tower, (188, 208), (193, 92), (209, 92), (214, 208), `#17324a`; a white band on it, (190.5, 150), (191.6, 128), (210.4, 128), (211.5, 150), `#e6ebe7`; a lantern, the rectangle at (190, 82), 22 × 13, radius 2, `#c2453d`. The sea: six waves in turn *r* = 0 to 5, each a line from x = −10 at y = 212 + 17 *r* made of eight arcs of 40 units, the first rising by 9 − *r*, in `#17324a`, 1.4 + 0.9 *r* wide, at 28 % + 12 % × *r*.

**The tram.** Two wires, lines at y = 74 and y = 82 from x = −10 to 320, `#8c6f9c`, 1.2 wide, and a pantograph, the triangle (150, 82), (170, 118), (120, 118), outlined 2 wide. The body, the rectangle at (−40, 118), 300 × 128, radius 16, `#c2453d`; a stripe on it at y = 196, 12 high, `#f8ead0` at 85 %. Five windows, 42 × 46, radius 6, at x = −22 + 54 *i*, y = 136, in `#f3b95f` (the fourth `#f8d576`, the second at 35 %). The driver: a disc at (162, 158), radius 9, and shoulders `M146 182 q16 −24 32 0Z`, both `#3a2347`. A rail, the line at y = 262, `#f3b95f` at 55 %, 2 wide.

**The garden.** A roof of steps in `#b2442f`: `M0 250 V196 H70 V160 H142 V210 H206 V140 H300 V250Z`. Four plants at (34, 176) size 26, (104, 134) size 34, (174, 184) size 24, (250, 108) size 42. A plant is a stem, a line from (0, size) up to (0, −0.4 size), `#24361f`, 3 wide, and four leaves `M0 0 Q (0.42 size) (−0.6 size) 0 (−1.25 size) Q (−0.42 size) (−0.6 size) 0 0` turned by −60°, −25°, 15° and 55°, the first `#24512f` and the others `#3f6b3a`.

### The faces of the start page

Three drawn faces and one letter, each a disc of 56 px cut from a square of 80 × 80 units. A face is, from the back: a ground; hair behind the head (Anna and Olga); the coat, `M12 84Q14 58 34 57V48H46V57Q66 58 68 84Z`; the neck, `M34 47H46V58Q40 64 34 58Z` in the skin colour made 8 % darker; the head, an ellipse at (40, 37), 12 across and 15 down in radius, in the skin colour; the front hair.

| | Ground | Hair | Skin | Coat | Hair behind the head | Front hair |
|---|---|---|---|---|---|---|
| Anna | `#cfe3d8` | `#5a2f22` | `#f0cdb2` | `#1f5e48` | `M25 37C24 22 30 15 40 15S56 22 55 37C55 48 58 57 61 68H19C22 57 25 48 25 37Z` | `M26 42C23 24 30 16 40 16S57 24 54 42C53 33 48 27 41 24C34 27 28 33 26 42Z` |
| Mark | `#cdd8ec` | `#24304a` | `#e3b590` | `#33477c` | none | `M28 38C24 24 30 16 41 16S56 24 52 38C52 33 50 30 48 28C43 30 36 30 32 28C30 30 28 33 28 38Z` |
| Olga | `#f0dcc0` | `#c98a2e` | `#f3d3bb` | `#8a3a5c` | `M25 37C24 22 30 16 40 16S56 22 55 37C56 45 57 52 50 53H30C23 52 24 45 25 37ZM40 5A7 7 0 1 1 40 19A7 7 0 1 1 40 5Z` (long hair and a knot) | `M27 40C24 24 30 17 40 17S56 24 53 40C53 36 52 33 50 31C44 28 36 28 30 31C28 33 27 36 27 40Z` |

The letter has no face: a disc in `muted` with a mail icon in `primary`.

## Words

Quotation marks around a name are “ ” in English and « » in Russian. The same action has the same name everywhere. **Delete** is for what goes to the trash; **Remove** for a part of a card, which the history keeps; **Take back** is for the trash; **Put it back** is for the history; **Undo** is for the notice that follows something one has just done. "Change" is the word for what the history lists. A new stage of a link is «Перемена» in Russian and "Stage" in English.

**Actions**

| Russian | English | Where |
|---|---|---|
| Войти / Выйти | Sign in / Sign out | start page; account menu and profile |
| Другой аккаунт / К книгам | Another account / To the books | refused page / missing page |
| Книга | Book | the button that adds a book |
| Создать | Create | the new book dialog |
| Открыть книгу | Open the book | the showcase |
| Название и обложка | Name and cover | menus; the pane |
| Скачать книгу / Копия книги | Download the book / Copy of the book | menu; row in the settings |
| Добавить корзину и историю | Add the trash and the history | the tick box beside the download |
| Карточка | Card | the main button of a section (and the thing's name) |
| Изменить / Готово | Edit / Done | the header of a card; dialogs |
| Скопировать текстом | Copy as text | card |
| Ещё | More | the menu beside Copy |
| Связать с карточкой | Link with a card | the menu of a card |
| Показать на доске | Show on a board | the menu of a card |
| Переместить в | Move to | the menu of a card |
| История изменений | History of changes | the menu of a card |
| Удалить | Delete | menus and settings, destructive |
| Переименовать | Rename | menus |
| Выше / Ниже | Move up / Move down | the menu of a row of the tree |
| Сделать разделом | Make it a section | the menu of a subsection |
| Новый раздел / Новый подраздел / Новая доска | New section / New subsection / New board | |
| Убрать поле / текст / фото / картинку | Remove the field / the text / the picture / the image | what a card owns |
| Убрать с доски | Take off the board | board |
| Вернуть | Take back | the trash |
| Вернуть, как было | Put it back | the history |
| В корзину | Move to the trash | the history, for a thing that was made |
| Отменить | Undo | notices |
| Отмена / Закрыть | Cancel / Close | dialogs / windows |
| Добавить / Очистить / Найти | Add / Clear / Find | |
| Дальше | Next | choosing cards to link |
| Связать | Link | the main button of the link dialog |
| Перемена / Убрать эту перемену | Stage / Remove this stage | a stage |
| Связь целиком | The whole link | the panel of a link |
| Разложить по связям | Arrange by links | board |
| Чего не хватает | What is missing | board |
| Добавить карточки / Добавить на доску / Добавить все | Add cards / Put on the board / Add all | board |
| Вся доска / Крупнее / Мельче | Whole board / Zoom in / Zoom out | board |
| Открыть карточку / Открыть страницей | Open the card / Open as a page | board |
| Открыть / Связать / Убрать | Open / Link / Take off | the bar over chosen cards, beside the icons |
| Сохранить в PNG | Save as PNG | board |
| Клавиши и мышь | Keys and mouse | board |
| Проиграть сюжет / Остановить | Play the story / Stop | board |
| Добавить фото / Заменить / Кадрировать | Add a picture / Replace / Crop | |
| Своя картинка | Your own image | cover, ground |
| Отключить | Disconnect | assistants |
| Скопировать адрес | Copy the address | assistants |
| Попробовать ещё раз | Try again | failure |
| Загрузить страницу заново | Load the page again | a part that did not load |
| Взять с полки «…» / Все книги / Другая книга | Take “…” from the shelf / All books / Another book | the shelf and the book menu |
| К содержанию | Skip to the content | the first stop of Tab |
| В книгу | To the book | a page that is not in the book |

**States and small words**

| Russian | English | Where |
|---|---|---|
| Сохраняется… / Сохранено / Не сохранено | Saving… / Saved / Not saved | the saving note |
| Загрузка | Loading | the turning circle while a picture is read |
| Взаимно | Mutual | a link |
| С самого начала | From the very beginning | the first stage |
| С события «…» / Меняется с события «…» | From “…” / Changes at “…” | a stage |
| Скрыта: её событие в корзине | Hidden: its event is in the trash | a link on a card |
| Имя и Имя | Name and Name | how a link is called |
| раньше | earlier | a card's link, before the words of an earlier stage |
| Выбрано: 3 / выбрана | Chosen: 3 / chosen | linking |
| исчезнет завтра / ещё 3 дня | disappears tomorrow / 3 days left | the trash |
| Раздел, 3 карточки | Section, 3 cards | the trash |
| Сегодня / Вчера | Today / Yesterday | the history |
| Вы / Все / Кто изменил | You / Everyone / Who changed it | the history |
| Было / Стало / пусто | Was / Became / empty | the history |
| Возвращено | Put back | a change that has been put back |
| Расстановка | Arrangement | the change that arranging a board makes |
| Новая карточка / Новый раздел / Новая доска / Новая связь | New card / New section / New board / New link | the history |
| Удалено в корзину / Возвращено из корзины | Moved to the trash / Taken back from the trash | the history |
| Подключён 2 дня назад | Connected 2 days ago | an assistant |
| 8 карточек, последняя правка 3 дня назад | 8 cards, last changed 3 days ago | the showcase |
| да / нет | yes / no | the history |
| Без названия | Untitled | a card, section, board without a name |

Dates are told as "5 minutes ago" or "2 hours ago" within the day, as "yesterday" and "3 days ago" up to two weeks, and as the day and month ("28 августа", "August 28") after, counted by the days of the calendar; under a minute it is "в эту минуту", "this minute", and in Russian two days ago is "позавчера"; the clock is two digits, the 24-hour form in Russian and the 12-hour form with AM or PM, without a zero before the hour, in English. Counts use the right plural: "1 карточка, 2 карточки, 5 карточек".

**Empty states and notes**

| Russian | English | Where |
|---|---|---|
| Книг пока нет / Первая начинается с названия. | No books yet / The first one starts with a name. | the shelf |
| Здесь пока пусто / Добавьте первую карточку или переместите сюда одну из другого раздела. | Nothing here yet / Add the first card, or move one here from another section. | a section |
| По запросу «…» ничего нет | Nothing found for “…” | a field that finds, in a section or beside a card |
| Ничего не нашлось | Nothing found | the search window |
| Доска пуста / Добавьте на неё первые карточки. | The board is empty / Put the first cards on it. | a board |
| Все карточки уже на доске | All cards are on the board already | Add cards |
| Всё на месте / Все связанные карточки на доске, у каждого упоминания есть связь. | Nothing is missing / Every linked card is on the board, and every mention has a link. | What is missing |
| В корзине пусто | The trash is empty | a trash |
| Всё хранится здесь 30 дней | Things stay here for 30 days | the sheet of a trash |
| Изменений пока нет / Здесь появится всё, что менялось за последние 30 дней. | No changes yet / Everything changed over the last 30 days will be listed here. | the history |
| Таких изменений нет | No changes here | the history, with a filter |
| Ни один ассистент не подключён | No assistant is connected | the settings |
| Пока ни с кем не связана | Not linked with anyone yet | a card being written |
| Напишите здесь… | Write here… | an empty text |
| Здесь ничего нет / Адрес набран с ошибкой, или страницу удалили. | There is nothing here / The address is mistyped, or the page has been deleted. | a missing page |
| У этого аккаунта нет приглашения / Willowia открывается по приглашению. Попробуйте адрес, на который оно пришло. | This account has no invitation / Willowia opens by invitation. Try the address the invitation came to. | the refused page |
| Эта часть страницы не загрузилась / Обычно достаточно загрузить страницу заново. | This part of the page did not load / Loading the page again is usually enough. | a part that failed to load |

**Notices**

| Russian | English |
|---|---|
| «Имя» в корзине | “Name” is in the trash |
| «Имя» снова на месте | “Name” is back |
| «Имя» снова на месте вместе с разделом «Раздел» | “Name” is back, and so is the section “Section” |
| «Имя» теперь в «Раздел» | “Name” is now in “Section” |
| Убрано с доски | Taken off the board |
| Карточки разложены | The cards are arranged |
| Теперь как было | As it was before |
| Связь в корзине | The link is in the trash |
| Карточка скопирована текстом / Браузер не дал скопировать карточку | The card is copied as text / The browser did not let the card be copied |
| Скопировано / Браузер не дал скопировать адрес | Copied / The browser did not let the address be copied |
| Доска сохранена картинкой / Доска не сохранилась. Попробуйте ещё раз. | The board is saved as a picture / The board was not saved. Try again. |
| Книга скачана / Не удалось сделать копию книги | The book is downloaded / The copy of the book could not be made |
| Имя отключён | Name is disconnected |
| Поле убрано / Текст убран / Фото убрано | Field removed / Text removed / Picture removed |
| Теперь как было. Раздел «…» тоже вернулся из корзины. | As it was before. The section “…” came back from the trash with it. |
| Теперь как было. Разделы «…», «…» тоже вернулись из корзины. | As it was before. The sections “…”, “…” came back from the trash with it. |
| Копия готова, но 2 картинки в неё не попали | The copy is ready, but 2 pictures could not be put into it |
| «…» уже есть в списке | “…” is already in the list |
| Текст не может быть длиннее 100 000 знаков / Списки не вкладываются глубже 20 уровней | A text cannot be longer than 100,000 characters / Lists cannot be nested deeper than 20 levels |
| Картинка больше 50 мегапикселей | The picture is larger than 50 megapixels |
| Картинка маленькая и может выглядеть размытой | The picture is small and may look blurred |
| Подойдут только JPEG, PNG и WebP / Файл больше 10 МБ / Этот файл не открывается как картинка | Only JPEG, PNG and WebP pictures fit / The file is larger than 10 MB / This file does not open as a picture |
| Не сохранено. Всё, что вы написали, осталось на странице. | Not saved. What you wrote is still on the page. |
| Вы вышли из аккаунта. Всё, что вы написали, осталось на странице. | You are signed out. What you wrote is still on the page. |
| Выберите карточки / Напишите словами или выберите значок / Две перемены на одном событии. Выберите для одной из них другое. | Choose cards / Say it in words or choose an icon / Two stages at one event. Choose another event for one of them. |
| Исчезнет только эта правка. Остальное, что написано позже, останется. | Only this change goes. Whatever was written later stays. |
| С кем связать? | Choose who to link with |

**Labels and hints**

| Russian | English | Where |
|---|---|---|
| Весь мир вашего романа под рукой / Герои, события и связи между ними, которые меняются вместе с сюжетом. | The whole world of your novel at hand / Its people, its events and the links between them, which change as the story goes on. | the start page |
| Общие / Вид / Ассистенты / Профиль | General / Look / Assistants / Profile | the settings |
| Язык / Тема / Цвет / Шрифт текстов / Размер текстов | Language / Theme / Colour / Typeface of texts / Size of texts | Look |
| Лампа гаснет, если рядом с ней лгут. | The lamp goes out when someone lies beside it. | the sample in Look |
| Ассистент читает и меняет ваши книги от вашего имени. | An assistant reads and edits your books on your behalf. | Assistants |
| Адрес для подключения | Address for connecting | Assistants |
| Вставьте его там, где ассистент просит адрес коннектора, сервера MCP. Он направит вас сюда, чтобы вы вошли и разрешили доступ. | Paste it where the assistant asks for the address of a connector, an MCP server. It will send you here to sign in and allow it. | its question mark |
| Отключить …? / Он больше не увидит ваших книг. Подключить его снова можно с его стороны. | Disconnect …? / It will no longer see your books. It can be connected again from its own side. | the question before disconnecting |
| Вы вошли как | Signed in as | Profile |
| Название книги / Удалить книгу | Name of the book / Delete the book | Name and cover |
| Книга такой, какая она сейчас, с текстами и картинками. Архив открывается без Willowia. | The book as it is now, with its texts and pictures. The archive opens without Willowia. | the question mark of Copy of the book |
| Все разделы / Все доски / Порядок разделов / Порядок досок / Порядок карточек | All sections / All boards / Order of sections / Order of boards / Order of cards | the settings, the menus |
| Настройки раздела / Настройки доски / Настройки всех разделов / Настройки всех досок | Section settings / Board settings / Settings of all sections / Settings of all boards | the menus of the tree |
| Карточки показывать: Портретами, Записками | Cards are shown as: Portraits, Slips | a section |
| Люди / Путь / Словарь / Заметки / Места / Вещи / Фигуры | People / Route / Dictionary / Notes / Places / Things / Shapes | the icons of a section |
| Внутри раздела / Сам по себе | Inside the section / On its own | a section |
| С чего начинается новая карточка / Поля / Тексты | New cards start with / Fields / Texts | a section |
| Готовые карточки не изменятся. | Existing cards stay as they are. | its question mark |
| Удалить раздел | Delete the section | a section |
| Связи меняются по событиям этого раздела, поэтому удалить его нельзя. | Links change at the events of this section, so it cannot be deleted. | Plot |
| Что попадает само / Ничего | Cards added by themselves / None | a board |
| Новые карточки выбранного раздела сами появятся на доске. | New cards of the chosen section get onto the board by themselves. | its question mark |
| Фон: Чистый, Обложка, Своя картинка / Размытие / Заметность | Background: Plain, Cover, Your picture / Blur / Visibility | a board |
| Удалить доску / Сами карточки останутся в книге. | Delete the board / The cards themselves stay in the book. | a board |
| Другие книги / Новая книга | Other books / New book | the shelf |
| Персонажи / Сюжет / Термины / Заметки | Characters / Plot / Terms / Notes | the sections of a new book |
| Возраст, Профессия / Внешность, Характер, Цель, Тайна / Описание / Связи героев | Age, Occupation / Appearance, Personality, Goal, Secret / Description / Character links | the starting set of Characters, that of the other sections, the first board |
| Разделы / Скрыть или показать список / Поиск по книге | Sections / Hide or show the list / Search the book | the tree |
| Карточка, раздел, слово из текста… | Card, section, word from a text… | the field of the search |
| Разделы и доски / Действия / Новая карточка в «…» | Sections and boards / Actions / New card in “…” | the search |
| Поиск: … | Search: … | the field that finds in a section |
| Поля / Метки / Тексты / Связи | Fields / Tags / Texts / Links | the parts of a card |
| Имя / Значение / Новая метка / Заголовок | Name / Value / New tag / Heading | hints in empty fields; the name of a card is Имя in a section shown as portraits, otherwise Название |
| Короткие факты: возраст, профессия, место. | Short facts: age, occupation, place. | the question mark of Fields |
| Карточки с одной меткой находятся вместе из любых разделов. | Cards with the same tag are found together from any section. | of Tags |
| Подробные описания. Чтобы упомянуть карточку, наберите @ и имя. | Longer descriptions. Type @ and a name to mention a card. | of Texts |
| Кто кому кем приходится и как это меняется по ходу сюжета. Те же связи видны на досках. | Who is what to whom, and how it changes as the story goes on. The boards show the same links. | of Links |
| Жирный / Курсив / Список / Нумерованный список / Упомянуть карточку | Bold / Italic / List / Numbered list / Mention a card | the toolbar |
| Отпустите файл здесь | Drop the file here | the picture of a card |
| JPEG, PNG или WebP до 10 МБ, лучше от 800 × 1000 | JPEG, PNG or WebP up to 10 MB, best from 800 × 1000 | the picture of a card or a cover |
| JPEG, PNG или WebP до 10 МБ, лучше от 2560 × 1440 | JPEG, PNG or WebP up to 10 MB, best from 2560 × 1440 | the ground of a board |
| Масштаб / На карточке / На доске / На обложке | Zoom / On the card / On a board / On the cover | Crop |
| Двигайте картинку мышью или стрелками | Drag the picture, or move it with the arrow keys | Crop |
| Что их связывает / Без значка / С какого события | What connects them / No icon / From which event | a stage |
| С этого события связь появится на доске. Позже можно добавить, как она меняется. | From this event on the board shows the link. Later you can add how it changes. | the question mark of From which event |
| Связь может меняться: сначала друзья, после пожара враги. Добавьте событие и новые слова. | A link may change: friends at first, enemies after the fire. Add the event and the new words. | of Stage |
| «Анна любит Марка» не значит, что Марк любит Анну. Включите, если чувство общее. | “Anna loves Mark” does not mean that Mark loves Anna. Turn this on when both do. | of Mutual |
| Связать выбранных и между собой | Link the chosen ones with one another too | the link dialog |
| Связаны, но не на доске / Упомянуты, но не связаны | Linked, but not on the board / Mentioned, but not linked | What is missing |
| связь с «…» / упоминает «…» | linked with “…” / mentions “…” | What is missing |
| Новая карточка здесь | New card here | the ground of a board |
| К списку / и ещё 3 | To the list / and 3 more | the history |

**Names for a screen reader** (that of the three dots is its tooltip too): Что это? / What is this? (a question mark), Действия: … / Actions: … (three dots), Профиль и настройки / Profile and settings (the round letter), Выбранная книга / The chosen book (the showcase), Рисунок / Drawing (the choice of a cover), Книги загружаются / Loading the books (the loading shapes of the shelf and of a book), Свернуть или развернуть / Fold or unfold (a section with subsections), Ширина столбца / Width of the column (the edge of the tree and of the list), новые правки ассистента / new edits by an assistant (the dot on History), Где вы / Where you are (the crumbs), Оформление / Formatting (the toolbar of a text), Кого упомянуть / Cards to mention (the list after @), События сюжета / Events of the plot (the line under a board), Найдите карточку, раздел или доску либо выберите действие. / Find a card, a section or a board, or pick an action. (the search).

**The parts of things in the history**: Название / Name, Кто это / Who it is, Раздел / Section, Фото / Picture, Метки / Tags, Обложка / Cover, Значок / Icon, Вид / Look, Место в списке / Place in the list, С чего начинаются карточки / New cards start with, Взаимно / Mutual, Что связывает / What connects them, Что попадает само / Cards added by themselves, Фон / Background. A field or a text is called by its own name. An arrangement is «Расстановка: 5 карточек», "Arrangement: 5 cards", and its block lists the names of the cards that were moved.

**The rows of Keys and mouse**, each with its mouse and its keys: Выбрать карточку / Choose a card (щелчок / click; Tab, Space); Выбрать несколько / Choose several (Shift и щелчок / Shift and click; Space); Выбрать все / Choose all (Ctrl A); Открыть карточку / Open the card (двойной щелчок / double click; Enter); Связать / Link (потянуть от края карточки к другой / drag from the edge of a card to another; L); Подвинуть карточку / Move a card (потянуть карточку / drag the card; arrows); Подвинуть доску / Move the board (потянуть фон / drag the ground; arrows); Масштаб / Zoom (колесо / wheel; + −); Вся доска / Whole board (0); Предыдущее и следующее событие / Previous and next event ([ ]); Убрать с доски / Take off the board (Delete); Снять выбор / Cancel the choice (Esc).

**Names of things** that the author sees, as the interface says them: Раздел / Section, Подраздел / Subsection, Карточка / Card, Поле / Field, Текст / Text, Кто это или что это / Who or what it is (the summary), Метка / Tag, Связь / Link, Доска / Board, Корзина / Trash, История / History, Ассистент / Assistant, Где упоминается / Mentioned in, Настройки / Settings, Конфиденциальность / Privacy, Исходный код / Source code. The three colours are Ива / Willow, Сумерки / Dusk, Ягода / Berry; the themes Светлая / Light, Тёмная / Dark, Как в системе / As in the system; the languages Русский, English, Как в браузере / As in the browser; the faces Golos, Onest, Source Serif; the orders Свой порядок / By hand, От А до Я / A to Z, От Я до А / Z to A, По числу карточек / By number of cards.
