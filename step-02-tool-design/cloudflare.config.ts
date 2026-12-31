import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		// The Worker's name, and so its URL: https://learn-mcp-step-02.<your-subdomain>.workers.dev
		name: "learn-mcp-step-02",
		// The newest date the installed local runtime supports (one day behind
		// 2026-12-31, when this step was created), so tests can run. No Node.js flag needed:
		// Node.js compatibility is on by default for dates from 2026-08-04.
		compatibilityDate: "2026-12-30",
		entrypoint,
		env: {
			// The shared store for the notes: the KV namespace learn-mcp-step-02-notes.
			NOTES: bindings.kv({ id: "bb53afd7a4b7456aa70f1c17d618f267" }),
		},
		// Workers Logs only, so you can see requests in the dashboard. Traces and
		// Issues are left off, because they can incur charges.
		observability: {
			enabled: true,
			logs: { enabled: true },
		},
	},
});
