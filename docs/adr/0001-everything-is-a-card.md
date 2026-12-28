# Everything is a card

A book holds sections, sections hold cards, and any card links to any other. Characters, events, places and notes are not separate types in the model: they are cards in different sections, and each card carries its own fields and texts. A section only holds the starting set a new card is given; changing the set leaves existing cards alone, and removing a field from one card leaves the others alone. The author wants to create sections of her own, and an assistant works better with one small set of operations than with a set per type.

Rejected: a dedicated model for each type, which gives stricter data but needs new code for every section the author thinks of.

A section may stand inside another, one level deep: Cities inside Places. A subsection is an ordinary section that names the one it stands in, so a card or a link needs to know nothing about it. The Plot section never stands inside another, because its order is the order of the story.

Rejected: all sections on one level, as first planned, where a long book turns into a long list; and a tree of any depth, where the author would build folders instead of writing, and which a phone cannot show.

A link belongs to its two cards. A board stores where its cards stand, which section it takes in, which cards were taken off, and what lies behind them, but never a link. An assistant can therefore record a link without touching any layout, and one card can appear on several boards.

A link changes over the story through stages, and a stage starts at a plot event rather than at a chapter number: chapters live in the manuscript, where their numbers shift. This makes the Plot section special: the order of its cards is the order of the story, and it cannot be deleted. The Characters section is remembered as well, because new cards and the first board depend on it. Both are recognised by a mark set when the book is created, never by name, since the author may rename them.
