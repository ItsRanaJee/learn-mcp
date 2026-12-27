import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

// Each tool is described for the model: its name, description and input
// schema are what Claude and ChatGPT read when they decide which tool to call.

const greetInput = z.object({
	name: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.describe('The name of the person to greet, for example "Ayesha".'),
});

const greetOutput = z.object({ greeting: z.string() });

const getTimeInput = z.object({
	timezone: z
		.string()
		.trim()
		.min(1)
		.max(64)
		.optional()
		.describe(
			'An IANA time zone such as "Asia/Karachi" or "America/Toronto". Leave it out for UTC.',
		),
});

const getTimeOutput = z.object({
	timezone: z.string(),
	localTime: z.string(),
	iso: z.string(),
});

/** Registers this step's tools on a server. Called once per request by the factory. */
function registerTools(server: McpServer): void {
	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			description:
				"Say hello to a person by name. Use this when the user asks you to greet or welcome someone.",
			inputSchema: greetInput,
			outputSchema: greetOutput,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ name }) => {
			const output = { greeting: `Hello, ${name}! Welcome to Stockroom's MCP server.` };
			return {
				content: [{ type: "text", text: output.greeting }],
				structuredContent: output,
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Get the current date and time, in UTC or in a given IANA time zone. Use this when the user asks what time or date it is somewhere.",
			inputSchema: getTimeInput,
			outputSchema: getTimeOutput,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ timezone }) => {
			const zone = timezone ?? "UTC";
			const now = new Date();
			let localTime: string;
			try {
				localTime = new Intl.DateTimeFormat("en-GB", {
					timeZone: zone,
					dateStyle: "full",
					timeStyle: "long",
				}).format(now);
			} catch {
				// A clear, recoverable error: the model can fix the zone and try again.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `"${zone}" is not a valid IANA time zone. Try one like "Asia/Karachi" or "Europe/London".`,
						},
					],
				};
			}
			const output = { timezone: zone, localTime, iso: now.toISOString() };
			return {
				content: [{ type: "text", text: `It is ${localTime} (${zone}).` }],
				structuredContent: output,
			};
		},
	);
}

/**
 * The factory. The handler calls it for every request, so each request gets
 * its own McpServer with its own state, and nothing leaks between users.
 */
function createServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-01", version: "0.1.0" });
	registerTools(server);
	return server;
}

// Built once, when the Worker starts. That's safe because the handler holds
// no request data: it only knows how to call createServer for each request.
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname === "/mcp") {
			return mcpHandler(request, env, ctx);
		}
		return new Response("Not found. The MCP endpoint is /mcp.", { status: 404 });
	},
} satisfies ExportedHandler<Env>;
