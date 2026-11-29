# TasksBar Stream Deck Plugin

Control [TasksBar](https://github.com/Daniel-Geron/TasksBar) from your Elgato Stream Deck (Windows).

## Actions
* **Add Task**: adds a task you set up (title and optional details) to a list you choose, or to the list TasksBar is showing. It syncs to Google Tasks or Tasks.org like any other task.
* **Create Sticky Note**: opens a new, empty sticky note.
* **Toggle Sticky Note**: opens one of your notes, or closes it if it's open. The key shows the note's name.
* **Open Task List**: shows a task list in TasksBar. The key shows the list's name.

A key shows a check mark when it worked, and a warning sign when TasksBar couldn't be reached.

## Installing
1. Download `com.danielgeron.tasksbar.streamDeckPlugin` from [Releases](https://github.com/Daniel-Geron/TasksBar-Stream-Deck-Plugin/releases) and open it. Stream Deck installs it.
2. In TasksBar, open **Settings → Behavior & Sync** and turn on **Stream Deck Integration**.
3. Drag the actions from the **TasksBar Integration** category onto your keys.

Requires Stream Deck 6.4 or newer and TasksBar 1.4.0 or newer. TasksBar must be running for the keys to work.

## How it works
TasksBar runs a small API on `http://localhost:37542/api/` while Stream Deck Integration is on. Only programs on your PC can use it, and web pages are refused.

## Building
```bash
npm install
npm run build
npx @elgato/cli pack com.danielgeron.tasksbar.sdPlugin --force
```
