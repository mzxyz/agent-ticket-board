# Agent Ticket Board

Read the [workflow](README.md#workflow) when refining, specifying, or delivering a ticket.

- **Tickets.** From the board root, run `npx --yes backlog.md@1.55.3 instructions overview` and read its guide for the action you are taking. Read linked specs before implementation. Use the Backlog.md CLI for changes to board records.
- **Checkouts.** Match ticket labels to keys in [projects.json](projects.json). Resolve checkout paths from this root. Read each affected checkout's `AGENTS.md` when present and inspect its code or contracts. Run implementation and verification commands from that checkout. Record shared delivery progress on the board.
- **Specs.** Follow [templates/spec.md](templates/spec.md) for new specs and delivery-status updates.
- **Docs.** Read [Documentation](README.md#documentation) before adding or refreshing project guides. Follow its source revision procedure when the board tracks documentation baselines.
- **Setup.** Use [$init-ticket-board](.agents/skills/init-ticket-board/SKILL.md) when setting up this board for a new workspace or adding local projects to it.
