import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { registerNotesTools } from "./notes.ts";

/**
 * The factory. The handler calls it for every request, so each request gets
 * its own McpServer with its own state, and nothing leaks between users.
 */
function createServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-02", version: "0.1.0" });
	registerNotesTools(server);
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
