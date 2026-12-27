# Assistants connect over MCP

The author talks to ChatGPT about her book and wants it to read and change the book directly. Willowia exposes its operations through an MCP endpoint that is part of the same app and follows the same rules as the site, so ChatGPT, Claude and other MCP clients connect the same way.

OpenAI's help lists custom MCP servers for Business, Enterprise and Edu only, so this was tested before anything was built. On 2026-12-26 a throwaway server without login was added to a personal Plus account, and an ordinary chat with GPT-6.2 Sol saved a note through it. Reading and connecting with a login were tried later, with the real endpoint: see the end.

An assistant edits without approval steps or "made by AI" marks. Card history and the trash, both kept for 30 days, cover mistakes.

Rejected:

- **Custom GPT with Actions**: OpenAI retired them on 2026-12-11.
- **Listing in the ChatGPT plugin directory**: needs identity checks and a review, which one author does not need.
- **Changes proposed for approval**: safer, but tiresome for the many small edits the author expects.

## How an assistant gets in

The endpoint is `/mcp`. It serves the protocol of 2026-07-28 and those of 2025 with the official library `@modelcontextprotocol/server`, and keeps no session between two requests.

The author lets an assistant in at WorkOS AuthKit, where she also signs in to the site. An assistant that comes without a permission is told where to ask for one, so the address of the endpoint is all it needs. ChatGPT and Claude introduce themselves by the address of a public document, which AuthKit reads; nothing is registered beforehand.

The permission is a token that WorkOS signs. It lasts five minutes, and the assistant renews it by itself. The endpoint checks with `jose` the signature, the issuer, the time, and that the token was given for this very address. The signature alone would not do, because WorkOS signs the sessions of the site with the same key. WorkOS can also give tokens to agents with an identity of their own, whether they act for a person or for nobody. All of them are refused, as in the example of its documentation on MCP.

The protocol wants requests from pages of unknown sites refused. Willowia admits its own address and those of ChatGPT and Claude, and writes every refusal into the log: Anthropic names too strict a check among the reasons why a connection fails.

Our document about the endpoint names the scope `offline_access`, although the protocol advises against that. WorkOS gives no renewal to an assistant that asks for `openid` without it, and ChatGPT is reported to do so; it would have to sign in again every five minutes.

A person who has never signed in on the site is asked to do that first. The site learns their language there, and a new book needs it for the names of its sections.

The page about privacy says that an assistant reads and changes the books, although at first it only adds them. An author who has let one in is not asked again when it learns more.

Rejected:

- **`mcp-handler` of Vercel**: the same library inside, two packages more, and no check of whom a token was given for.
- **The check in the library of WorkOS**: made for the sessions of the site. It does not look at whom a token was given for, and it asks for the time of the login, which WorkOS does not list among what the token of an assistant says.
- **Dynamic client registration**: the protocol is giving it up, and every connection would leave one more application at WorkOS.
- **A copy of AuthKit's document at our own address**, for assistants that know only the protocol of March 2025: ChatGPT and Claude find the login without it.
- **Creating the author at the first request of an assistant**: there would be no language for the sections.

## What was seen with the real assistants

Tried by hand at the public address on 2026-12-27.

- **ChatGPT, personal Plus account, in a browser**: the author signed in, and an ordinary chat listed her books and added one, which then showed on the site. At least a quarter of an hour after the first use, three times as long as a permission lasts, the same chat still read the books without a new login, so the permission is renewed. The connection made in the browser also reads the books in the app on the phone.
- **Pictures from a chat with ChatGPT** reach Willowia, one attached by the author and one ChatGPT has drawn alike. A tool names the parameter in `openai/fileParams`, and ChatGPT puts an `https` address at `oaiusercontent.com` there, with the type and the name of the file. The file came from there without a redirect: 416 KB of WebP for the attached picture, 3.7 MB of PNG for the drawn one. So ChatGPT can set the picture of a card. No browser stands in between to make it smaller, so Willowia has to do that itself or keep it as it comes. Claude cannot do it: by [its documentation](https://claude.com/docs/connectors/building/files.md) it passes files only to connectors listed in its directory, and in another way. That was read, not tried.
- **Claude Code** signed in, listed the books and added one, which showed on the site. Seven minutes after the login it still read them, so it renews the permission too. Claude on the web was not tried: the maintainer's account could not add a connector.
- **An assistant removed in WorkOS**: its application was deleted under **Connect → Applications**. Claude Code was still connected shortly before that. Less than two minutes later it asked for a new login, and after one it read the books again. The endpoint itself does not ask WorkOS about a removal: as WorkOS documents, a permission already given passes until it runs out, five minutes at most. Deleting the application takes the assistant away from all authors together, but does not ban it: the next login creates the application anew. For a single author WorkOS documents a request to its API.
