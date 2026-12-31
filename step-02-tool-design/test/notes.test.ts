import { env, exports } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vite-plus/test";

// Every MCP request under the 2026-07-28 spec describes itself: the protocol
// version and client capabilities travel in _meta, and the method in a header.
const PROTOCOL_VERSION = "2026-07-28";

type ToolResult = {
	isError?: boolean;
	content: Array<{ type: string; text: string }>;
	// Each tool has its own shape, so the tests read only the fields they need.
	structuredContent?: {
		id?: string;
		title?: string;
		body?: string;
		deletedId?: string;
		notes?: Array<{ id: string; title: string; tag?: string; body?: string }>;
		nextCursor?: string;
	};
};

type ToolArgs = Record<string, string | number | undefined>;

type Tool = { name: string; annotations: Record<string, boolean> };

async function rpc<T>(
	method: string,
	params: Record<string, string | ToolArgs>,
	name?: string,
): Promise<T> {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": PROTOCOL_VERSION,
			"mcp-method": method,
			...(name ? { "mcp-name": name } : null),
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method,
			params: {
				...params,
				_meta: {
					"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
	expect(response.status).toBe(200);
	const reply = await response.json<{ result: T }>();
	return reply.result;
}

function callTool(name: string, args: ToolArgs = {}): Promise<ToolResult> {
	return rpc<ToolResult>("tools/call", { name, arguments: args }, name);
}

async function createNote(title: string, tag?: string): Promise<string> {
	const result = await callTool("create_note", {
		title,
		body: `Text of ${title}`,
		...(tag ? { tag } : null),
	});
	expect(result.isError).toBeFalsy();
	return result.structuredContent?.id ?? "";
}

beforeEach(async () => {
	const { keys } = await env.NOTES.list();
	await Promise.all(keys.map((key) => env.NOTES.delete(key.name)));
});

describe("notes tools", () => {
	it("saves a note, lists it without its text, then reads it by ID", async () => {
		const id = await createNote("Ali, Karachi Foods", "client");

		const list = await callTool("list_notes");
		expect(list.structuredContent?.notes).toEqual([
			{ id, title: "Ali, Karachi Foods", tag: "client", createdAt: expect.any(String) },
		]);
		// The text for the model must hold the ID, or it can't call get_note.
		expect(list.content[0]?.text).toContain(id);

		const note = await callTool("get_note", { id });
		expect(note.structuredContent?.body).toBe("Text of Ali, Karachi Foods");
	});

	it("lists newest first, one page at a time", async () => {
		for (const title of ["first", "second", "third"]) {
			await createNote(title);
			await new Promise((resolve) => {
				setTimeout(resolve, 5);
			});
		}

		const page1 = await callTool("list_notes", { limit: 2 });
		expect(page1.structuredContent?.notes?.map((note) => note.title)).toEqual(["third", "second"]);

		const cursor = page1.structuredContent?.nextCursor;
		const page2 = await callTool("list_notes", { limit: 2, cursor });
		expect(page2.structuredContent?.notes?.map((note) => note.title)).toEqual(["first"]);
		expect(page2.structuredContent?.nextCursor).toBeUndefined();
	});

	it("deletes one note and leaves the others", async () => {
		const gone = await createNote("old");
		const kept = await createNote("new");

		const result = await callTool("delete_note", { id: gone });
		expect(result.structuredContent).toEqual({ deletedId: gone, title: "old" });

		const list = await callTool("list_notes");
		expect(list.structuredContent?.notes?.map((note) => note.id)).toEqual([kept]);
	});
});

describe("errors tell the model what to do next", () => {
	it.each(["get_note", "delete_note"])(
		"%s points to list_notes for an unknown ID",
		async (tool) => {
			const result = await callTool(tool, { id: "does-not-exist" });
			expect(result.isError).toBe(true);
			expect(result.content[0]?.text).toContain("does-not-exist");
			expect(result.content[0]?.text).toContain("list_notes");
		},
	);

	it.each([
		["title", { title: " ", body: "text" }],
		["body", { title: "No text" }],
		["body", { title: "Too long", body: "x".repeat(2001) }],
		["tag", { title: "Bad tag", body: "text", tag: "customer" }],
	])("create_note names the bad field (%s) and saves nothing", async (field, args) => {
		const result = await callTool("create_note", args);
		expect(result.isError).toBe(true);
		expect(result.content[0]?.text).toContain(field);
		expect((await env.NOTES.list()).keys).toHaveLength(0);
	});
});

describe("annotations", () => {
	it("marks the read tools and the destructive tool", async () => {
		const { tools } = await rpc<{ tools: Array<Tool> }>("tools/list", {});
		const hints = Object.fromEntries(tools.map((tool) => [tool.name, tool.annotations]));

		expect(Object.keys(hints).sort()).toEqual([
			"create_note",
			"delete_note",
			"get_note",
			"list_notes",
		]);
		expect(hints.list_notes).toMatchObject({ readOnlyHint: true });
		expect(hints.get_note).toMatchObject({ readOnlyHint: true });
		expect(hints.create_note).toMatchObject({ readOnlyHint: false, destructiveHint: false });
		expect(hints.delete_note).toMatchObject({ readOnlyHint: false, destructiveHint: true });
	});
});

it("returns 404 outside /mcp", async () => {
	const response = await exports.default.fetch("https://example.com/");
	expect(response.status).toBe(404);
});
