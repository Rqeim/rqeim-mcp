# Rqeim MCP

[![Rqeim MCP server](https://glama.ai/mcp/servers/Rqeim/rqeim-cloud-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Rqeim/rqeim-cloud-mcp)
[![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=Rqeim&config=%7B%22url%22%3A%22https%3A//app.rqeim.com/mcp%22%2C%22disabled%22%3Afalse%2C%22autoApprove%22%3A%5B%5D%7D)


Connect an AI agent to [Rqeim](https://app.rqeim.com) and it can create, deploy, inspect and
diagnose the applications on your account: environments, previews, logs, domains, health and backups.

This repository is the public distribution bundle for the Rqeim MCP server. It contains no
server code: the server is hosted at `https://app.rqeim.com/mcp`.

---

## 1. What the server does

Rqeim runs Docker applications from a Git repository: you push, it deploys. With this server
an agent works the same way a person does in the dashboard:

- read the account's projects, environments, health and deploy history;
- open a copy of a project, change its code in a sandboxed machine, preview it, and publish it;
- read logs, run scheduled jobs, restore a backup (with explicit confirmation).

Every change is asked for explicitly by the person in the conversation. The server never decides on
its own to deploy, delete, or touch production.

## 2. Connect

### Claude Code

```bash
claude mcp add --transport http rqeim https://app.rqeim.com/mcp
```

Or install the plugin, which also adds the workflow skill and a stop check: while the last
Rqeim answer still lists `pending` work (a running deploy, an unrated one), Claude Code is asked
once to finish it before ending its turn.

```bash
claude plugin marketplace add Rqeim/rqeim-mcp
claude plugin install rqeim@rqeim
```

Claude Code opens a browser to sign in to your Rqeim account the first time.

### Gemini CLI

```bash
gemini extensions install https://github.com/Rqeim/rqeim-mcp
```

### ChatGPT and Claude (web, desktop, mobile)

Add a custom connector with the URL `https://app.rqeim.com/mcp` and sign in when asked.

### Codex and other MCP clients

Streamable HTTP at `https://app.rqeim.com/mcp`, OAuth 2.1 with dynamic client registration and
PKCE. An account API token works too, as `Authorization: Bearer <token>`.

## 3. Authentication

The server signs users in with OAuth 2.1, discovered from the standard well-known documents:

| Document | URL |
| --- | --- |
| Protected resource metadata (RFC 9728) | `https://app.rqeim.com/.well-known/oauth-protected-resource/mcp` |
| Authorization server metadata (RFC 8414) | `https://app.rqeim.com/.well-known/oauth-authorization-server` |

Clients register themselves (`/oauth/register`), use PKCE with `S256`, and receive a token scoped to
`mcp` alone. A token is an hour long, refreshed without a new sign-in.

An unauthenticated request answers `401` with a challenge that carries:

```http
WWW-Authenticate: Bearer resource_metadata="https://app.rqeim.com/.well-known/oauth-protected-resource/mcp", scope="mcp"
```

## 4. Tools

Every tool is one intent. Reads change nothing and answer without confirmation; tools that change
something take a `requestId` (generated when omitted) and destructive or production tools also need
`confirm: true` after the person agrees. A change runs in the background and returns a task key:
follow it with `wait`.

Tools are named after Linux commands: `ls` and `stat` (projects), `systemctl_failed` (what is broken),
`fork` (open a copy), `bash` and `batch` (work in it), `journalctl` (logs), `merge` (publish), `rmfork`
(discard), `wait` (follow a task), `man` (the guide). The server lists three tools
that do not change: `apropos` finds every other one, and `call_read_tool` (reads) or `call_tool`
(changes) runs it, so a new tool reaches you with nothing to update.

Call `man` before the first change: it is the current, complete description of the workflow and
the rules (written for the model, kept up to date by the service).

## 5. Data and privacy

The server reads and writes only the account that signed in. It stores no conversation content and
returns no telemetry identifiers in tool results. See [PRIVACY.md](PRIVACY.md).

## 6. Limits

- Machine operations (deploy, build, restore) are asynchronous: `wait` follows one to its end and
  says how long its kind usually takes.
- Production is read-and-diagnose for agents: a change goes through an environment first, then a
  deploy.

## 7. Support

- Support: support@rqeim.com
- API reference (OpenAPI): https://app.rqeim.com/api/v1/openapi.json
- Status: https://app.rqeim.com/up
- Issues with this bundle: https://github.com/Rqeim/rqeim-mcp/issues
