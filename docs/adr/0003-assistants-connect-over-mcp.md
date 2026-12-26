# Assistants connect over MCP

The author talks to ChatGPT about her book and wants it to read and change the book directly. Willowia exposes its operations through an MCP endpoint that is part of the same app and follows the same rules as the site, so ChatGPT, Claude and other MCP clients connect the same way.

OpenAI's help lists custom MCP servers for Business, Enterprise and Edu only, so this was tested before anything was built. On 2026-12-26 a throwaway server without login was added to a personal Plus account, and an ordinary chat with GPT-6.2 Sol saved a note through it. Reading notes back and connecting with a login were not tested.

An assistant edits without approval steps or "made by AI" marks. Card history and the trash, both kept for 30 days, cover mistakes.

Rejected:

- **Custom GPT with Actions**: OpenAI retired them on 2026-12-11.
- **Listing in the ChatGPT plugin directory**: needs identity checks and a review, which one author does not need.
- **Changes proposed for approval**: safer, but tiresome for the many small edits the author expects.
