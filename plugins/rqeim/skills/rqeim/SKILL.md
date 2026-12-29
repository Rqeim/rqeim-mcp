---
name: rqeim
description: Work on the applications in a Rqeim account. Use when a person asks to deploy, preview, diagnose, read logs from, open a domain for, back up, or roll back an app hosted on Rqeim, or asks what is broken.
---

# Rqeim

The `rqeim` MCP server (already connected through this plugin) manages the applications on the
person's Rqeim account.

## Always start here

Call `man` once in a conversation. It is the current and complete description of the workflow
and of the rules, and the service keeps it up to date — never save a copy of it, never trust a copy
you saved earlier.

## How the account is organised

- **Project**: a Git repository, in the person's Rqeim organisation.
- **Environment**: a copy of a project where work happens. It has its own branch (`env-<name>`), its
  own machines, and its own preview addresses. A long-lived environment is the normal place for
  private data or a different migration; otherwise delete it when the work is done.
- **Production**: follows the default branch. A push to it deploys by itself.

## The loop

1. **Read.** `ls`, `stat`, `ps` (a project's environments). When the person says something is
   broken, start with `systemctl_failed` instead of guessing.
2. **Change in a copy.** `fork`, then `bash` or `batch` (several reads, edits and commands in one
   call). `runlevel` chooses what the copy runs, and `ip_set` gives it a preview address.
3. **See it.** Look at the preview, not at production. `journalctl` when it does not come
   up.
4. **Publish or discard.** `merge` pushes the commit to the production branch fast-forward and
   deploys, then removes the copy; `rmfork` discards it. Both need the person's explicit
   permission in the conversation.

These tools are not listed: call `apropos` with nothing first, for how to work, the tools used most
with their inputs, and the map of the rest (domains, environment variables, backups, rollback). Run
each with `call_read_tool` (reads) or `call_tool` (changes).

## Rules that are easy to get wrong

- A change never happens inside the request: it is queued and returns a task key. Follow it with
  `wait` (it waits up to 80 seconds). Honour `retryAfterSeconds`. Do not call the same change
  again while its task is queued or running: repeats cancel each other.
- Every write takes a `requestId`; it is generated for you when omitted and returned in the result.
  Reuse the same `requestId` only to retry the same intent.
- Destructive and production tools need `confirm: true`, and only after the person agrees.
- An error with code `uncertain` means the outcome is unknown. Read the current state before
  retrying; never retry blind.
- Never print a token, an API key, or an environment secret in the conversation.

## Times

`wait` returns `usualSeconds`, how long that kind of task usually takes. Allow up to 20 minutes
before calling a task stuck.

## Dates and numbers

Every time in a result is ISO 8601 in UTC.
