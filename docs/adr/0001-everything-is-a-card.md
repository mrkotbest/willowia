# Everything is a card

A book holds sections, sections hold cards, and any card links to any other. Characters, events, places and notes are not separate types in the model: they are cards in different sections, and each card carries its own fields and texts. The author wants to create sections of her own, and an assistant works better with one small set of operations than with a set per type.

Rejected: a dedicated model for each type, which gives stricter data but needs new code for every section the author thinks of.

A link belongs to its two cards, and a board stores only positions. An assistant can therefore record a relationship without touching any layout, and one card can appear on several boards.

A link changes over the story through stages, and a stage starts at a plot event rather than at a chapter number: chapters live in the manuscript, where their numbers shift. This makes the Plot section and the order of its cards the one place where the model treats a section specially.
