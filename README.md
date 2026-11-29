# TasksBar Stream Deck Plugin

A companion Stream Deck plugin for [**TasksBar**](https://github.com/Daniel-Geron/TasksBar)—a lightweight Windows productivity widget built with WPF and Windows App SDK. This plugin allows you to control your tasks and sticky notes directly from your Elgato Stream Deck.

---

## Features

- 🚀 **Add Pre-made Tasks**: Push a task you set up (title and optional details) into TasksBar, to a list you choose or to the list TasksBar is showing. It syncs to Google Tasks or Tasks.org like any other task.
- 📝 **Create Sticky Notes**: Open a new, empty sticky note with the press of a single button.
- 🔄 **Toggle Sticky Notes**: Open one of your notes, or close it if it's open. The key shows the note's name and keeps it up to date.
- 📂 **Switch Task Lists**: Pick any of your local, Google Tasks or Tasks.org lists and show it in TasksBar. The key shows the list's name.

Keys show a check mark when they worked, and a warning sign when TasksBar couldn't be reached.

---

## Prerequisites

1. **TasksBar App**: TasksBar **1.4.0 or newer** running on your Windows PC.
2. **Local API Server**: Inside TasksBar's settings (*Behavior & Sync*), make sure **Stream Deck Integration** is toggled **ON** so the local server can accept commands. Only programs on your PC can use it; web pages are refused.
3. **Stream Deck** 6.4 or newer.

---

## Installation

1. Go to the [Releases](https://github.com/Daniel-Geron/TasksBar-Stream-Deck-Plugin/releases) page.
2. Download the latest `.streamDeckPlugin` file.
3. Double-click the file to install it automatically via the Elgato Stream Deck software.
4. Drag the actions from the **TasksBar Integration** category onto your keys.

---

## Building from Source

If you want to modify or compile the plugin yourself:

1. Clone this repository:
```bash
git clone https://github.com/Daniel-Geron/TasksBar-Stream-Deck-Plugin.git
```
2. Install dependencies:
```bash
npm install
```
3. Build the TypeScript code:
```bash
npm run build
```
4. Pack into an installer:
```bash
npx @elgato/cli pack com.danielgeron.tasksbar.sdPlugin --force
```
