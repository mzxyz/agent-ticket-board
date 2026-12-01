# <Product change>

## Delivery status

| Field | Current state |
| --- | --- |
| Status | 🔵 `Specification in progress` |
| Updated (UTC) | YYYY-MM-DD |
| Linked tickets | No linked tickets |
| What remains | Summarise the remaining work, blockers and verification needed for sign-off. |

<!--
Keep this section first. Use a short spec-level status and a coloured tag:
🟡 for pending work, 🔵 for work in progress, 🔴 for blocked delivery, and 🟢 for verified completion.

Link the portal spec from each ticket using its documentation field. Run
`node scripts/sync-spec-ticket-status.mjs` to refresh counts and one row per
linked ticket in this format:

| Ticket | Work | Status | Updated or created (UTC) |
| --- | --- | --- | --- |
| [TICKET-ID](/tasks/TICKET-ID) | Ticket title | 🔵 `In Progress` | YYYY-MM-DD |

Use the ticket's exact status with its coloured tag: 🟢 `Done`, 🔵 `In Progress`,
🔴 `Blocked`, or 🟡 `To Do`. For archived tickets, use ⚪ `Archived (To Do)`
with the recorded status in parentheses. Exclude archived rows from active counts.
Use the ticket's updated date, or its created date when no update exists.

Refresh the status, counts, dates and remaining work from Backlog.md and current
verification evidence when reviewing delivery or updating a linked ticket's status or verification.
Set the summary's Updated (UTC) date to the day of that review. Keep the spec
status open while required implementation, rollout or verification remains.
When setting the spec status to verified complete, prefix its Backlog.md title
with `✅ `, for example `✅ Report exports`.
Remove the prefix if the spec is reopened.
-->

## Outcome and scope

State the user outcome, affected flows and scope boundaries. Link the refinement if available.

## Expected behavior

Describe the normal flow and relevant error, recovery or permission cases.

## Service responsibilities and contracts

Identify each affected repository, its responsibility and the shared API or data contract. Record compatibility and sequencing requirements where applicable.

## Acceptance and verification

Describe observable acceptance criteria and how to verify the full flow across affected services.

## Rollout

Record any required migration, deployment order and rollback steps.

## Progress and launch checklist

- [ ] List the remaining implementation, rollout and verification milestones. Check each item when its completion is recorded.
