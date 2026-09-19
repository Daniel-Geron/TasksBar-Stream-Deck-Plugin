# TasksBar Stream Deck Plugin

A companion Stream Deck plugin for [**TasksBar**](https://github.com/Daniel-Geron/TasksBar)—a lightweight Windows productivity widget built with WPF and Windows App SDK. This plugin allows you to control your tasks and sticky notes directly from your Elgato Stream Deck.

---

## Features

- 🚀 **Add Pre-made Tasks**: Instantly push configured tasks (with custom titles and details) straight into TasksBar.
- 📝 **Create Sticky Notes**: Spawn new sticky notes instantly with the press of a single button.
- 🔄 **Toggle Saved Notes**: Display live text previews of your active sticky notes right on your Stream Deck keys and toggle their visibility on screen.
- 📂 **Switch Task Lists**: Dynamically load your local lists or synced Google Task lists and switch between them seamlessly.

---

## Prerequisites

1. **TasksBar App**: Ensure you have TasksBar running on your Windows PC.
2. **Local API Server**: Inside TasksBar's settings (*Behavior & Sync*), make sure **Stream Deck Integration** is toggled **ON** so the local server can accept commands.

---

## Installation

1. Go to the [Releases](https://github.com/Daniel-Geron/TasksBar-Stream-Deck-Plugin/releases) page.
2. Download the latest `.streamDeckPlugin` file.
3. Double-click the file to install it automatically via the Elgato Stream Deck software.

---

## Building from Source

If you want to modify or compile the plugin yourself:

1. Clone this repository:
 ```bash
git clone [https://github.com/Daniel-Geron/TasksBar-Stream-Deck-Plugin.git](https://github.com/Daniel-Geron/TasksBar-Stream-Deck-Plugin.git)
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
npx @elgato/cli pack com.danielgeron.tasksbar.sdPlugin
```
