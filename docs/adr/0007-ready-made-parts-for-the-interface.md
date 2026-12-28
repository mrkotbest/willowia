# Ready-made parts for the interface

The site is built with the parts of the mockup the author approved:

- **Tailwind CSS 4** for styles, with the colours of `docs/design.md` as its variables. Next.js takes it in through `@tailwindcss/turbopack`.
- **shadcn/ui on Base UI** (`@base-ui/react`) for dialogs, menus, lists and fields. Its components are copied into the repository, where they are ours to change. It brings `class-variance-authority`, `cn` and `cmdk` along; `tw-animate-css` stays out, because a transition between the states Base UI marks does the same without a package.
- **`lucide-react`** for icons, free to use under the ISC licence. `docs/design.md` names each icon that is used.
- **React Flow** (`@xyflow/react`) for boards.
- **Tiptap** (`@tiptap/core`, `pm`, `react`, `starter-kit`, `extension-mention`, `suggestion`) with `@tiptap/markdown` for writing, and `@floating-ui/dom` to place the list of cards after `@`.
- **The same `@tiptap/markdown` for reading.** It needs no browser, so the server reads the text, and a card that is only read does not load the editor.
- **`fflate`** for the archive of a book.

Rejected:

- **Styles and dialogs of our own**: fewer packages, but focus, Escape, screen readers and small screens have to be solved again for every window.
- **A second reader of Markdown**, such as `marked` alone: the rules for mentions, HTML and links would stand in two places, and a text could read one way and open for writing another.
- **Vite**: the mockup runs on it, the site stays on Next.js.

## What a text may hold

Texts are Markdown. The editor offers bold, italic and two kinds of lists; a heading is the name of the text itself. Anything else that an assistant or a paste brings in, such as a table, a dividing line, a link or the box of a list with ticks, is shown and kept as the words it was written in. The same holds for HTML: it never becomes part of the page, and it never disappears.

## The code of the mockup

The mockup stays private, because it holds the author's book. A part of its code may be carried over when it fits: it is then read like new code, brought to `docs/code-style.md`, and searched for the author's names before it is committed. Its storage is not carried over, since it keeps the books in the browser.
