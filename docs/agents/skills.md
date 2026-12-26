# Installed skills

Copies in `.claude/skills`, each read before it was added. They are advice for code: `docs/code-style.md`, the ADRs and `CLAUDE.md` win over them. To update one, read the difference from the commit below, copy it again and repeat the change named here.

| Skills | Source | Commit |
|---|---|---|
| `deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-composition-patterns`, `vercel-optimize`, `vercel-react-best-practices`, `vercel-react-native-skills`, `vercel-react-view-transitions`, `web-design-guidelines`, `writing-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `18e8440` |
| `next-*` | [vercel/next.js](https://github.com/vercel/next.js/tree/canary/skills) | `323db03` |
| `shadcn` | [shadcn-ui/ui](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) | `7d685c2` |
| `supabase-postgres-best-practices` | [supabase/agent-skills](https://github.com/supabase/agent-skills) | `c9be0e9` |
| `react-flow` | [framara/react-flow-skill](https://github.com/framara/react-flow-skill) | `b060a63` |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | `719bc4d` |

Changed here:

- `shadcn` ran freshly downloaded code each time it was loaded, without asking. That command and its advance permission are removed.
- `writing-guidelines` fetched its rules from the network at every use. They are now a copy in the skill.

React Flow's makers publish no skill of their own, so `react-flow` comes from an independent author.

The MCP server `next-devtools` is set up in `.mcp.json` with a fixed version and its telemetry off.
