import streamDeck, { action, KeyDownEvent, SingletonAction, WillAppearEvent, DidReceiveSettingsEvent } from "@elgato/streamdeck";

const API_URL = "http://localhost:37542/api";

@action({ UUID: "com.danielgeron.tasksbar.addtask" })
export class AddTaskAction extends SingletonAction {
    override async onKeyDown(ev: KeyDownEvent) {
        // Fetch settings and cast as "any" to bypass the strict TypeScript error
        const settings = (await ev.action.getSettings()) as any;
        
        await fetch(`${API_URL}/add-task`, {
            method: "POST",
            body: JSON.stringify({
                title: settings?.title || "New Task",
                details: settings?.details || "",
                listId: settings?.listId || "@default"
            })
        });
    }
}

@action({ UUID: "com.danielgeron.tasksbar.newnote" })
export class NewNoteAction extends SingletonAction {
    override async onKeyDown(ev: KeyDownEvent) {
        await fetch(`${API_URL}/new-note`, { method: "POST" });
    }
}

@action({ UUID: "com.danielgeron.tasksbar.switchlist" })
export class SwitchListAction extends SingletonAction {
    // Runs when the button becomes visible on the Stream Deck
    override async onWillAppear(ev: WillAppearEvent) {
        const settings = (await ev.action.getSettings()) as any;
        if (settings?.listName) {
            await ev.action.setTitle(settings.listName);
        }
    }

    // Runs instantly when the HTML settings UI saves a new dropdown selection
    override async onDidReceiveSettings(ev: DidReceiveSettingsEvent) {
        const settings = (await ev.action.getSettings()) as any;
        if (settings?.listName) {
            await ev.action.setTitle(settings.listName);
        }
    }

    override async onKeyDown(ev: KeyDownEvent) {
        const settings = (await ev.action.getSettings()) as any;
        
        await fetch(`${API_URL}/switch-list`, {
            method: "POST",
            body: JSON.stringify({ listId: settings?.listId || "@default" })
        });
    }
}

@action({ UUID: "com.danielgeron.tasksbar.togglenote" })
export class ToggleNoteAction extends SingletonAction {
    // Runs when the button becomes visible on the Stream Deck
    override async onWillAppear(ev: WillAppearEvent) {
        try {
            const response = await fetch(`${API_URL}/get-notes`);
            const notes = await response.json();
            const settings = (await ev.action.getSettings()) as any;
            
            const targetNote = notes.find((n: any) => n.Id === settings?.noteId);
            if (targetNote) {
                const preview = targetNote.Text.substring(0, 15) + (targetNote.Text.length > 15 ? "..." : "");
                await ev.action.setTitle(preview);
            }
        } catch (e) {
            await ev.action.setTitle("Not\nFound");
        }
    }

    // Runs instantly when the HTML settings UI saves a new dropdown selection
    override async onDidReceiveSettings(ev: DidReceiveSettingsEvent) {
        const settings = (await ev.action.getSettings()) as any;
        if (settings?.notePreview) {
            await ev.action.setTitle(settings.notePreview);
        }
    }

    override async onKeyDown(ev: KeyDownEvent) {
        const settings = (await ev.action.getSettings()) as any;
        await fetch(`${API_URL}/toggle-note`, {
            method: "POST",
            body: JSON.stringify({ id: settings?.noteId })
        });
    }
}

// Log level now takes a string instead of an enum object
streamDeck.logger.setLevel("info");

// Register all actions with the system
streamDeck.actions.registerAction(new AddTaskAction());
streamDeck.actions.registerAction(new NewNoteAction());
streamDeck.actions.registerAction(new SwitchListAction());
streamDeck.actions.registerAction(new ToggleNoteAction());

streamDeck.connect();