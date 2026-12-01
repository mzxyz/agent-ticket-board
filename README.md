# Agent Ticket Board

Manage work across local repositories in a single Backlog.md board. Tickets, specs, and shared verification live here. Implementation and tests run in the affected checkouts. A ticket can carry several project labels when the change ships as one unit.

## Quick start

With Git, Node.js 22 or later, and npm available, run these commands from the board root.

```sh
npx --yes backlog.md@1.55.3 task list --plain
npx --yes backlog.md@1.55.3 browser
```

Open the loopback URL printed by Backlog.md. The browser and CLI read and write the same files. The board starts empty. Commit the board files with Git to share them, and use a separate local port if you run several boards. Use `browser --port 6430` for an alternate port.

## Configure the board

Open a copy or checkout of this template for your workspace. If you copied the files into a new directory without Git metadata, run `git init` there. To have Codex set it up, ask:

> Use $init-ticket-board to name this board Platform and register my local checkouts at ../platform-web and ../platform-api.

The [setup skill](.agents/skills/init-ticket-board/SKILL.md) is included in the repository. For manual setup:

1. Name the board with `npx --yes backlog.md@1.55.3 config set projectName "Platform"`. The default ticket prefix is `BOARD`. If the board has never had tickets and you want a custom prefix, set `task_prefix` in [backlog/config.yml](backlog/config.yml) before creating the first ticket. Use letters only and avoid the reserved prefixes `draft`, `doc`, and `decision`. Keep the prefix stable after tickets exist, including archived tickets.
2. Add each existing checkout to [projects.json](projects.json). The registry key is its ticket label. Use lowercase letters, digits, and hyphens. Resolve paths relative to the board root. Absolute paths also work for a single machine. Relative paths keep a shared layout portable.

   ```json
   {
     "projects": {
       "web": { "name": "Platform Web", "checkout": "../platform-web" },
       "api": { "name": "Platform API", "checkout": "../platform-api" }
     }
   }
   ```

3. Use those keys as ticket labels. To see them as suggestions in the browser before creating tickets, add them to the `labels` list in `backlog/config.yml`. Keep any existing non-project labels, such as `bug`.

The CLI works directly. To register this board as an optional local Codex MCP server, provide the absolute path to your board checkout and choose a server name unique to that checkout.

```sh
codex mcp add platform-board -- npx --yes backlog.md@1.55.3 mcp start --cwd /absolute/path/to/board
```

### Claude Code

Start Claude Code from the board root. To configure the board, ask:

> Read `.agents/skills/init-ticket-board/SKILL.md` and follow it to name this board Platform and register my local checkouts at `../platform-web` and `../platform-api`.

Claude Code v2.1.277 and later can load `AGENTS.md` directly. If Claude Code uses `CLAUDE.md` for your project, add `@AGENTS.md` on its own line in a `CLAUDE.md` at the board root to load the shared instructions. [Claude Code project instructions](https://code.claude.com/docs/en/memory)

To make the skill available as `/init-ticket-board`, run the following once from the board root on macOS or Linux, then open Claude Code. [Claude Code skills](https://code.claude.com/docs/en/skills)

```sh
mkdir -p .claude/skills &&
  ln -s ../../.agents/skills/init-ticket-board .claude/skills/init-ticket-board
```

Claude Code can use the Backlog.md CLI directly. To give it access to sibling checkouts for implementation, start it with `claude --add-dir ../platform-web --add-dir ../platform-api`, using your actual checkout paths.

## Workflow

1. **Refine.** For work that needs a decision, copy the [refinement template](templates/refinement.md) to `refinements/<slug>.md` and record the desired outcome and open questions.
2. **Specify.** For changes that need a durable spec, use the [spec template](templates/spec.md). Create it in the board's Documentation area under `specs` using the browser or `doc create` and `doc update`. Link to the refinement if there is one. Small changes can start as tickets.
3. **Queue.** Add the affected project labels, observable acceptance criteria, and the spec link. Use one ticket for work that ships together. Link independently deliverable tickets through dependencies.
4. **Build.** Move the ticket to **In Progress**. Read its spec and each checkout's instructions. Use the board ticket ID in related PRs and put blockers, decisions, and verification evidence in the ticket's Implementation Notes.
5. **Close.** Verify the acceptance criteria across the affected checkouts and complete any required rollout. Record what shipped and how it was verified in the Final Summary, then move the ticket to **Done**.

Read `npx --yes backlog.md@1.55.3 instructions overview` and the matching action guide before editing tickets. To create and find a cross-project ticket:

```sh
npx --yes backlog.md@1.55.3 task create "Let users export reports" -l web,api \
  --ac "A user can download a CSV from the reports page"
npx --yes backlog.md@1.55.3 task list --labels api --plain
```

## Documentation

Use the **Documentation** tab to open the **Project Documentation** index. Keep shared behavior in specs and project-specific setup, architecture, testing, and operations in guides. Put guides in a docs folder named after the project key. Link to other portal pages with `/documentation/<numeric-id>` and link to concrete source files at the reviewed revision.

### Spec ticket status

When creating or editing a related ticket, add the spec as a documentation reference, for example `--doc /documentation/2` using the ID reported when the document was created. Board-relative paths under `backlog/docs/` are supported too. For documents created with type `specification` and the template's **Delivery status** section, refresh the linked ticket counts, statuses, and dates with:

```sh
node scripts/sync-spec-ticket-status.mjs --check
node scripts/sync-spec-ticket-status.mjs
```

Use `--check` to report stale specs without writing. Update the spec-level status and remaining work from the delivery evidence.

### Track source revisions

For project guides you want to keep in sync with a Git branch, add a `documentation` object to the project's registry entry.

```json
{
  "name": "Platform API",
  "checkout": "../platform-api",
  "documentation": {
    "remote": "origin",
    "branch": "main"
  }
}
```

Run `node scripts/docs-sync.mjs api` to fetch that branch and report the revision and any changes since the documented commit. Omit project keys to inspect all entries with revision tracking. Use `--cached` to inspect existing remote-tracking refs without fetching. Review the exact reported `sourceCommit` with `git show` or `git ls-tree`. Update and verify the affected docs, then save that commit as `documentation.documentedCommit` in the same board change as the docs. A missing commit calls for a baseline review.

The board runs locally, and Backlog.md remote operations and automatic commits are disabled by default. Use ordinary Git commands to share board changes.
