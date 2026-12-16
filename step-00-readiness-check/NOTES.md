# Step 00 notes: readiness check

Done between 2026-12-04 and 2026-12-16, in a Claude project thread, on Windows (PowerShell).

## Tool versions

| Tool | Version | OK? |
| --- | --- | --- |
| Node.js | v26.14.0 | Yes (the check asks for 24.22.1 or later). The bootcamp is written for Node 24, so if a later step fails with an odd Node error, try Node 24 LTS first. |
| npm | 11.16.0 | Yes |
| Git | 2.56.0.windows.4 | Yes |
| Wrangler (`npx wrangler`) | 4.171.1 | Yes |

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Doing it now: commit, tag `step-00-done` and push this file in GitHub Desktop | Nothing yet |
| 2. The terminal | Yes. Ran the version checks inside my fork's folder. A variable set with `$env:` lives only in that terminal session, so a new window doesn't have it. | Nothing needed |
| 3. Reading TypeScript | Results right on all three questions. I needed help with why 2.5 fails: Zod's `.int()` rule rejects it, `safeParse` returns `success: false`, and `fetch` is never called. | To review: [14.4 What is a schema?](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/data-models-and-schemas/#what-is-a-schema), [14.5 What rules can a schema hold?](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/schema-rules/#what-rules-can-a-schema-hold) |
| 4. HTTP, JSON and APIs | Yes. Status 200, `content-type: application/json`, `default_branch` is `main`, a missing repo gives 404. | Nothing needed |
| 5. SQL basics | Result right (one row, Karachi Foods, 500). I needed help with why Lahore Traders disappears (`WHERE` filters before `GROUP BY`) and with primary key `customers.id` and foreign key `orders.customer_id`. | To review: [19.2 Tables, rows and keys](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/tables-rows-and-keys-from-zero/), [19.3 Reading SQL, Block 3](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/reading-sql/#block-3-count-rows-or-count-values) |
| 6. Keeping secrets safe | Yes. Locally in `.dev.vars` (kept out of git by `.gitignore`), deployed with `npx wrangler secret put NEON_URL`, and a leaked key is rotated first. | [17.8 Where do the secrets live?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/securing-a-remote-server/#where-do-the-secrets-live) (explained in the thread) |
| 7. Working with Claude in a Claude project | Yes. The `build-mcp-server` skill answered "a remote server over streamable HTTP" without editing files, and I checked Claude's account of its access against my project settings. | Nothing needed |

## Reflection

<!-- Write these three lines yourself, in your own words. -->

- What I learned: I learned, how to start a project in claude code desktop edition. 
- What was hard, and how I got past it: Overall first starting was very hard, envisioning the whole spectrum was hard, trying to capture the whole idea.
- What I will learn next on my own: I am trying to understand myself the full MCP role, how it works and how to setup in any org. 
