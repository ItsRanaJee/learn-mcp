# A bad tool beside a good one

Both tools save a note. The bad one is `process` in `src/bad-tool.ts`, which the server never loads. The good one is `create_note` in `src/notes.ts`.

Test request: **"Save a note: called Ali, he wants a price list on Friday."**

|                 | Bad: `process`                         | Good: `create_note`                                | Why the good one is called correctly more often                                                            |
| --------------- | -------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Name**        | Could mean anything                    | Says what it does, in the user's words             | Some clients search tool names for words from the request. "Note" is in `create_note`, not in `process`    |
| **Description** | None                                   | Says what it does and when to use it               | The model never sees the code, so the description is its main reason to pick a tool                        |
| **Fields**      | `data` and `type`, with no explanation | `title`, `body` and `tag`, each explained          | The model knows which part of the request goes in which field                                              |
| **Required**    | Nothing                                | `title` and `body`                                 | A call with nothing in it is refused, not saved as an empty note                                           |
| **Limits**      | Any text of any length                 | Title 120 characters, body 2,000, tag one of three | Bad input fails early, with a message that names the field                                                 |
| **Annotations** | None                                   | Not read-only, not destructive                     | Without them, MCP assumes a tool may be destructive, so the app may ask for a confirmation it doesn't need |
| **Result**      | "OK"                                   | The saved note, with its new ID                    | The model can tell the user what was saved, and use the ID in its next call                                |
| **ID**          | Uses `type` as the key                 | Made by the server                                 | With `process`, two notes of the same type replace each other without a warning                            |

## In one line

The model sees only a tool's name, description, schema and annotations, so those words are the interface, and vague words give wrong calls.
