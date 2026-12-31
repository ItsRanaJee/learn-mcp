import type { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { z } from "zod";

/**
 * DELIBERATELY BAD, for comparison with create_note in notes.ts. Nothing
 * imports this file, so the live server never offers this tool.
 * TOOL-DESIGN.md explains what is wrong with it.
 */
export function registerBadTool(server: McpServer): void {
	server.registerTool(
		"process",
		{
			inputSchema: z.object({
				data: z.string().optional(),
				type: z.string().optional(),
			}),
		},
		async ({ data, type }) => {
			await env.NOTES.put(`${type}`, `${data}`);
			return { content: [{ type: "text", text: "OK" }] };
		},
	);
}
