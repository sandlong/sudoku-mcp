# Sudoku MCP Server

A Cloudflare Worker exposing a small remote MCP server at `/mcp`. It implements
five gameplay tools: `start_game`, `get_game`, `play_move`, `check_game`, and
`reset_game`.

## Local development

```sh
npm install
npm test
npm run build
npm run dev
```

The project uses the Cloudflare CLI (`cf`) with the Cloudflare Vite plugin;
the Worker is configured in `cloudflare.config.ts`. `npm run build` writes Build
Output and generated types to `.cloudflare/`, then type-checks. The root
endpoint is a health response; MCP clients should use the dev server's `/mcp`.

## Optional secret path

Set the Worker secret `SECRET_PATH` to a hard-to-guess path string to move the
MCP endpoint to `/<SECRET_PATH>/mcp`. For example, a value of `example-secret`
would make the endpoint `/example-secret/mcp`; `/mcp` then returns 404.
When `SECRET_PATH` is unset or empty, the endpoint stays at `/mcp`.

In production, set it as a secret build variable (see Automatic deployment).
For local development, place it in a git-ignored `.dev.vars` file.
When enabled, the root health response does not publish the secret path.
Anyone who learns the complete URL can still access the MCP.

## Automatic deployment

Cloudflare Workers Builds connects this repository's `main` branch to the
existing `sudoku-mcp` Worker. Its build command is `npm test && npm run build`
and its deploy command is `npm run deploy`.

All runtime configuration lives in the Worker's build variables (dashboard:
Worker > Settings > Build > Variables and secrets), which are the single
source of truth:

- `SECRET_PATH` (secret build variable): uploaded as a Worker secret on each
  deploy by `scripts/deploy.mjs`, which fails if any secret declared with
  `bindings.secret()` in `cloudflare.config.ts` is missing.

Values edited under the Worker's runtime "Variables and Secrets" are replaced
on the next deploy; change the build variable and redeploy instead. For a
manual deployment, export the same variables, then run `npm ci`, `npm test`,
`npm run build`, and `npm run deploy`.

## Authentication

The Cloudflare CLI signs in with `npx cf auth login` (check with
`npx cf auth whoami`), or uses `CLOUDFLARE_API_TOKEN` when set.

This Worker intentionally has no application-level auth or user-account layer,
as specified by the development plan. Add access control at the deployment
boundary before exposing a production endpoint.

## Game behavior

Puzzles are normalized to one 81-character row-major grid. Whitespace is
ignored, `.` and `0` mean empty, and digits `1-9` are givens. `start_game`
accepts only uniquely solvable puzzles and stores the solution privately inside
one SQLite-backed Durable Object per game ID. `play_move` enforces only visible
row/column/box conflicts; `check_game` is the tool that evaluates entries
against the hidden solution. Every state response includes the canonical
initial/current grids and a labeled board rendering.
