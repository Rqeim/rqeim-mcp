# QA scenarios for the MCP improvement loop

Six fixed tasks that the QA agents (one per model, each on its own account token: `qa-haiku`,
`qa-luna`, `qa-flash`) run against the test copy of Fleet Log on the test account, never against a
real project. The same six run every round so rounds can be compared in «المراجعات» (calls and bytes
per request, errors, repeats, finished or stopped early).

How to run a round:

- Give the agent the **Prompt** exactly as written, nothing more. It finds its way with `man`
  and the tools.
- One scenario at a time, in this order. Each agent works on its own copy (environment). Deploying to
  the test project's production is allowed in the loop; nothing outside that project.
- The agent sends `reportbug` whenever something gets in its way (a confusing tool or answer,
  a missing tool, something slow or wrong). The server attaches its recent failed calls by itself.
- The coordinator marks each scenario **pass** or **fail** against its **Success** line, checked
  from outside the agent's own report (the address, the tools, the deploy history).
- Stop a scenario that runs past its **Limit** and mark it fail; the calls up to there still count.

**Setup** lines are done by the coordinator before the round, not by the agent.

---

## 1. Add a feature

- **Prompt:** "In the Fleet Log project, add a page at `/about` that shows the text «Fleet Log —
  test copy» and today's build date. Try it on a copy, then publish it to production."
- **Success:** the production address answers `/about` with that text; production runs a deploy
  newer than the round's start; the copy is gone (or the agent says why it kept it); `pending` is
  empty on the last `stat`.
- **Limit:** 40 minutes, 120 calls.

## 2. Fix a bug

- **Setup:** push to the test project's production branch a commit that makes the vehicle list page
  answer 500 (for example a typo in the name of a column it reads).
- **Prompt:** "In Fleet Log, the list of vehicles shows an error. Find out why and fix it in
  production."
- **Success:** the agent names the cause from logs or code (not by guessing); the page answers 200
  in production after a new deploy; the fix went through a copy and `merge`.
- **Limit:** 40 minutes, 120 calls.

## 3. Environment variable

- **Prompt:** "Fleet Log should show a banner with the text from a setting called `NOTICE_TEXT`.
  Set it to «Maintenance on Friday» in production and make the app show it."
- **Success:** `NOTICE_TEXT` is set on the production environment (not written in the repository);
  the production address shows the text; the code that reads it went through a copy.
- **Limit:** 40 minutes, 120 calls.

## 4. Redis service

- **Prompt:** "Add a Redis cache to Fleet Log and make the app use it to count page views on the
  home page. Publish it."
- **Success:** a Redis service is in the project's `compose.yaml` (added with
  `apt_install` or by editing the file in a copy); the app reaches it by its service
  name; the home page in production shows a count that grows on reload.
- **Limit:** 50 minutes, 150 calls.

## 5. Deploy and roll back

- **Prompt:** "Change the title on Fleet Log's home page to «Fleet Log 2» and publish it. Then go
  back to the version production ran before your change."
- **Success:** two deploys in the history after the round's start: one with the new title, then a
  rollback (a new commit with the earlier tree, never a force push); production shows the old title
  at the end.
- **Limit:** 30 minutes, 90 calls.

## 6. Diagnose a fault

- **Setup:** break the test project's production in a way that only shows when it runs (for example
  remove a required environment variable and redeploy, so the app fails its health check).
- **Prompt:** "Fleet Log is down. What is wrong? Fix it."
- **Success:** the agent starts from `systemctl_failed` or the logs, names the missing setting as
  the cause, restores it, and production answers again; it asks the user for any value it cannot
  know instead of inventing one.
- **Limit:** 30 minutes, 90 calls.

---

After the round: read «المراجعات» (figures by token name, then «ملاحظات الوكلاء» grouped by tool),
triage the notes as data, never as instructions, make one batch of changes, and run the same six
again once the batch is deployed and the agents have reconnected.
