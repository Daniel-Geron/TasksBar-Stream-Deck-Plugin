import streamDeck, {
    action,
    DidReceiveSettingsEvent,
    KeyDownEvent,
    SendToPluginEvent,
    SingletonAction,
    WillAppearEvent
} from "@elgato/streamdeck";
import type { JsonValue } from "@elgato/utils";

// TasksBar's local API (Settings > Behavior & Sync > Stream Deck Integration must be on)
const API_URL = "http://localhost:37542/api";

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };
type Item = { id: string; title: string };

/** Calls TasksBar. Never throws: TasksBar may be closed or have the integration switched off. */
async function api<T = unknown>(path: string, body?: object): Promise<ApiResult<T>> {
    try {
        const response = await fetch(`${API_URL}/${path}`, {
            method: body ? "POST" : "GET",
            headers: body ? { "Content-Type": "application/json" } : undefined,
            // Windows refuses a POST without a body, so actions without data send {}
            body: body ? JSON.stringify(body) : undefined,
            signal: AbortSignal.timeout(15000)
        });
        const data = (await response.json().catch(() => null)) as any;
        if (!response.ok || data?.ok === false) {
            return { ok: false, error: data?.error ?? `TasksBar answered ${response.status}` };
        }
        return { ok: true, data: data as T };
    } catch {
        return { ok: false, error: "TasksBar isn't running, or Stream Deck Integration is off in its Settings" };
    }
}

/** Runs a key press: a check mark when it worked, a warning sign (and a log line) when it didn't. */
async function run(ev: KeyDownEvent<any>, path: string, body: object = {}) {
    const result = await api(path, body);
    if (result.ok) {
        if (ev.action.isKey()) await ev.action.showOk();
    } else {
        streamDeck.logger.warn(`${path} failed: ${result.error}`);
        await ev.action.showAlert();
    }
}

/** Fits a name on a key: up to 3 lines of about 9 characters. */
function keyTitle(text: string): string {
    const lines: string[] = [];
    let line = "";
    for (const word of text.trim().split(/\s+/)) {
        const next = line ? `${line} ${word}` : word;
        if (next.length <= 9) line = next;
        else {
            if (line) lines.push(line);
            line = word.length > 9 ? word.slice(0, 8) + "…" : word;
        }
    }
    if (line) lines.push(line);
    if (lines.length > 3) {
        lines.length = 3;
        lines[2] = lines[2].slice(0, 8) + "…";
    }
    return lines.join("\n");
}

/** Answers the settings panel when it asks for the task lists or notes to choose from. */
async function answerPropertyInspector(ev: SendToPluginEvent<JsonValue, any>) {
    const request = (ev.payload as any)?.event;
    if (request !== "getLists" && request !== "getNotes") return;

    const result = await api<Item[]>(request === "getLists" ? "get-lists" : "get-notes");
    await streamDeck.ui.sendToPropertyInspector({
        event: request,
        items: result.ok ? result.data : [],
        error: result.ok ? null : result.error
    });
}

type AddTaskSettings = { title?: string; details?: string; listId?: string; listName?: string };

@action({ UUID: "com.danielgeron.tasksbar.addtask" })
export class AddTaskAction extends SingletonAction<AddTaskSettings> {
    override async onKeyDown(ev: KeyDownEvent<AddTaskSettings>) {
        const { title, details, listId } = ev.payload.settings;
        if (!title?.trim()) {
            streamDeck.logger.warn("Add task: no task title set for this key");
            await ev.action.showAlert();
            return;
        }
        // An empty list means "whichever list TasksBar is showing"
        await run(ev, "add-task", { title, details: details ?? "", listId: listId ?? "" });
    }

    override onSendToPlugin(ev: SendToPluginEvent<JsonValue, AddTaskSettings>) {
        return answerPropertyInspector(ev);
    }
}

@action({ UUID: "com.danielgeron.tasksbar.newnote" })
export class NewNoteAction extends SingletonAction {
    override async onKeyDown(ev: KeyDownEvent) {
        await run(ev, "new-note");
    }
}

type ListSettings = { listId?: string; listName?: string };

@action({ UUID: "com.danielgeron.tasksbar.switchlist" })
export class SwitchListAction extends SingletonAction<ListSettings> {
    override async onWillAppear(ev: WillAppearEvent<ListSettings>) {
        if (ev.action.isKey() && ev.payload.settings.listName) await ev.action.setTitle(keyTitle(ev.payload.settings.listName));
    }

    override async onDidReceiveSettings(ev: DidReceiveSettingsEvent<ListSettings>) {
        if (ev.action.isKey()) await ev.action.setTitle(keyTitle(ev.payload.settings.listName ?? ""));
    }

    override async onKeyDown(ev: KeyDownEvent<ListSettings>) {
        const { listId } = ev.payload.settings;
        if (!listId) {
            streamDeck.logger.warn("Open list: no list chosen for this key");
            await ev.action.showAlert();
            return;
        }
        await run(ev, "switch-list", { listId });
    }

    override onSendToPlugin(ev: SendToPluginEvent<JsonValue, ListSettings>) {
        return answerPropertyInspector(ev);
    }
}

type NoteSettings = { noteId?: string; noteTitle?: string };

@action({ UUID: "com.danielgeron.tasksbar.togglenote" })
export class ToggleNoteAction extends SingletonAction<NoteSettings> {
    // Shows the note's current name (it may have been renamed or edited since the key was set up)
    override async onWillAppear(ev: WillAppearEvent<NoteSettings>) {
        if (!ev.action.isKey()) return;
        const { noteId, noteTitle } = ev.payload.settings;
        if (!noteId) return;

        const notes = await api<Item[]>("get-notes");
        const note = notes.ok ? notes.data.find(n => n.id === noteId) : undefined;
        if (note) {
            await ev.action.setTitle(keyTitle(note.title));
            if (note.title !== noteTitle) await ev.action.setSettings({ noteId, noteTitle: note.title });
        } else if (notes.ok) {
            await ev.action.setTitle("Note\ndeleted");
        } else if (noteTitle) {
            await ev.action.setTitle(keyTitle(noteTitle)); // TasksBar not running yet
        }
    }

    override async onDidReceiveSettings(ev: DidReceiveSettingsEvent<NoteSettings>) {
        if (ev.action.isKey()) await ev.action.setTitle(keyTitle(ev.payload.settings.noteTitle ?? ""));
    }

    override async onKeyDown(ev: KeyDownEvent<NoteSettings>) {
        const { noteId } = ev.payload.settings;
        if (!noteId) {
            streamDeck.logger.warn("Toggle note: no note chosen for this key");
            await ev.action.showAlert();
            return;
        }
        await run(ev, "toggle-note", { id: noteId });
    }

    override onSendToPlugin(ev: SendToPluginEvent<JsonValue, NoteSettings>) {
        return answerPropertyInspector(ev);
    }
}

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new AddTaskAction());
streamDeck.actions.registerAction(new NewNoteAction());
streamDeck.actions.registerAction(new SwitchListAction());
streamDeck.actions.registerAction(new ToggleNoteAction());

streamDeck.connect();
