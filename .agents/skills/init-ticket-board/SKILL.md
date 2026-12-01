---
name: init-ticket-board
description: Configure this shared Backlog.md board for one or more local Git repositories, or add repositories to an existing board. Use for board setup and checkout mapping.
---

# Set up the shared ticket board

1. Work from the intended board checkout. Read [Configure the board](../../../README.md#configure-the-board), `backlog/config.yml`, and `projects.json`. Use the requested display name and repositories. If the user names a project but leaves its path implicit, inspect the nearby checkouts and verify the match. Ask for the path if multiple checkouts match.
2. Verify each checkout with `git -C <path> rev-parse --show-toplevel`. Read its `AGENTS.md` if present. Configure the display name and add or update one registry entry per checkout. Use a short, stable key as its ticket label and add the key to the board's label suggestions. Preserve existing entries and labels on an established board. Set a new ticket prefix only for an unused board and only when requested.
3. If the user requests project guides or revision tracking, follow [Documentation](../../../README.md#documentation). Use the requested branch and remote, or inspect the checkout's Git configuration to identify the intended source. Leave `documentedCommit` unset until the guides have been checked against an exact commit.
4. From the board root, run `npx --yes backlog.md@1.55.3 task list --plain`. Confirm the board loads and each configured label resolves to the intended checkout. Report the board name, label-to-checkout mapping, and the command to open it. Create tickets or change source repositories only when requested.
