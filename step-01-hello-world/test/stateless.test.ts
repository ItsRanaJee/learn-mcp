import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";

// Every MCP request under the 2026-07-28 spec describes itself: the protocol
// version and client capabilities travel in _meta, and the method in a header.
const PROTOCOL_VERSION = "2026-07-28";

type GreetReply = {
	id: number;
	result: { structuredContent: { greeting: string } };
};

async function callGreet(id: number, name: string): Promise<GreetReply> {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": PROTOCOL_VERSION,
			"mcp-method": "tools/call",
			"mcp-name": "greet",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: {
				name: "greet",
				arguments: { name },
				_meta: {
					"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
	expect(response.status).toBe(200);
	return response.json<GreetReply>();
}

describe("the server keeps no state between requests", () => {
	it("answers 20 concurrent greet calls, each with its own name", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `User${i + 1}`);

		// Fire all 20 at once, so they overlap inside the same Worker.
		const replies = await Promise.all(names.map((name, i) => callGreet(i + 1, name)));

		replies.forEach((reply, i) => {
			expect(reply.id).toBe(i + 1);
			expect(reply.result.structuredContent.greeting).toBe(
				`Hello, ${names[i]}! Welcome to Stockroom's MCP server.`,
			);
		});
	});

	it("returns 404 outside /mcp", async () => {
		const response = await exports.default.fetch("https://example.com/");
		expect(response.status).toBe(404);
	});
});
