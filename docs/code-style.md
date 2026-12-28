# Code style

These rules win over the habits of libraries, samples and generated code. Where they are silent, follow the neighbouring file. What a tool can check is checked on every pull request.

## Naming and structure

- English in identifiers and comments. Russian only in interface texts, in test data, and in a migration that looks for names the site has given.
- Names are short and say what the thing is, without abbreviations.
- One class or component per file.
- In a class: constants and fields, properties, constructor, then methods from public to private. No region markers.
- Everything has the narrowest visibility that works; a module exports only what another one uses.
- Constants live at module level, not inside functions.
- A feature that replaces another removes it in the same change.

## Writing

- Loops always have braces. `if` too, except for a single-line body on the next line.
- A variable or parameter holding a primitive, or an array of primitives, states its type. Other types are inferred.
- Parameters stay on one line. One assignment per line.
- A blank line between logical blocks, between functions and before the closing `return`.
- Callbacks are named functions or `function` expressions, not arrow functions. A one-line getter may be an arrow.
- A caught error is always logged, also when there is a fallback.

## Comments

- A comment says why, where the code cannot: a rule imposed from outside, a reason not visible here, a trap in a library. One line, two when the meaning needs it.
- Each value of an enumeration has a one-line comment.
- Never: ticket numbers, dates, names, history, sample code, a restatement of the code.

## Dependencies

A new package needs the maintainer's agreement, except those already named in the spec, an ADR or a ticket.

## Working in parallel

Several tickets are often built at once, so shared files are split to keep them apart:

- Interface texts are split by feature, in one file per language.
- Migrations are named by time, never by a running number, and only add to what is already merged.
- Each feature keeps its operations, tools and tests in its own files.
