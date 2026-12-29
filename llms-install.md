# Installing Rqeim (for an agent)

Rqeim is a **remote** MCP server. There is nothing to clone, build or run locally, and no
API key to paste: it is a Streamable HTTP endpoint with standard MCP authorization (OAuth 2.1).

```json
{
  "mcpServers": {
    "rqeim": {
      "type": "streamable-http",
      "url": "https://app.rqeim.com/mcp"
    }
  }
}
```

Claude Code:

```bash
claude mcp add --transport http rqeim https://app.rqeim.com/mcp
```

## What happens on first use

1. The server answers `401` with `WWW-Authenticate` pointing at
   `https://app.rqeim.com/.well-known/oauth-protected-resource/mcp`.
2. Register a client dynamically (RFC 7591) at the registration endpoint named in
   `https://app.rqeim.com/.well-known/oauth-authorization-server`.
3. Run the authorization code flow with PKCE (S256). The browser opens the Rqeim sign-in page; the
   user signs in and presses **Allow**. A `localhost` redirect URI is fine.
4. Send `Authorization: Bearer <access_token>` on every request. The token lasts one hour; refresh
   it with the refresh token (60 days).

## If OAuth is not supported by the client

Ask the user for an API token from `https://app.rqeim.com/account#api` (the API section)
and send it as the same `Authorization: Bearer <token>` header. Tokens are created and revoked
there; there is no other key.

## What the tools do

The server lists three tools that do not change: `apropos` finds every other one, and
`call_read_tool` (reads) or `call_tool` (changes) runs it. Call `apropos` with nothing first: it
answers how to work, the tools used most with their inputs, and the map of the rest. Tools are named
after Linux commands; never guess a name. Tools that destroy something or touch production
require the user's explicit confirmation (`confirm: true`).

- Read-only: `man` (the guide, read it first), `ls`, `stat`, `systemctl_failed` (what is broken),
  `ps` (environments), `apt_list` (templates), `git_log` (deploys), `make_log` (a deploy's log),
  `journalctl` (logs), `wait` (follow a task).
- Changing: `init` (create a project), `fork` (open a copy), `runlevel`, `start`, `pull`,
  `git_remote`, `bash`, `batch`, `ip_set` (addresses), `reportbug`.
- Destructive: `merge` (publishes a copy to production), `rmfork` (discards a copy).
- The user's other connected apps (mail, calendar, documents): `skills`, `execute`, `resume`.
