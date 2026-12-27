import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		// The Worker's name, and so its URL: https://learn-mcp-step-01.<your-subdomain>.workers.dev
		name: "learn-mcp-step-01",
		// Today's date in UTC when this step was created. No Node.js flag needed:
		// Node.js compatibility is on by default for dates from 2026-08-04.
		compatibilityDate: "2026-12-20",
		entrypoint,
		// Workers Logs only, so you can see requests in the dashboard. Traces and
		// Issues are left off, because they can incur charges.
		observability: {
			enabled: true,
			logs: { enabled: true },
		},
	},
});
