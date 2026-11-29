// Shared code for the key settings panels (property inspectors).
// Each page defines window.onSettings(settings) and calls TB.save(settings) when something changes.
// Task lists and notes are asked from the plugin, which gets them from TasksBar.

const TB = (() => {
    let socket = null;
    let context = null;
    let actionUuid = null;
    const waiting = {};

    function send(message) {
        if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
    }

    return {
        save(settings) {
            send({ event: "setSettings", context, payload: settings });
        },

        /** Asks the plugin for "getLists" or "getNotes". Resolves with { items, error }. */
        request(kind) {
            return new Promise(resolve => {
                waiting[kind] = resolve;
                send({ event: "sendToPlugin", action: actionUuid, context, payload: { event: kind } });
            });
        },

        /** Fills a <select> with items, keeping the saved choice even if TasksBar is closed. */
        fillSelect(select, result, savedId, savedTitle, firstOption) {
            select.innerHTML = "";
            if (firstOption) select.add(new Option(firstOption.title, firstOption.id));
            for (const item of result.items) select.add(new Option(item.title, item.id));

            if (savedId && ![...select.options].some(o => o.value === savedId)) {
                // Not in the list: TasksBar is closed, or the list/note was deleted
                select.add(new Option(savedTitle ? `${savedTitle} (not found)` : "(not found)", savedId));
            }
            if (savedId !== undefined) select.value = savedId;
        },

        connect(port, uuid, registerEvent, info, actionInfo) {
            context = uuid;
            const parsed = JSON.parse(actionInfo);
            actionUuid = parsed.action;

            socket = new WebSocket("ws://127.0.0.1:" + port);
            socket.onopen = () => {
                send({ event: registerEvent, uuid });
                window.onSettings(parsed.payload.settings || {});
            };
            socket.onmessage = e => {
                const message = JSON.parse(e.data);
                if (message.event === "sendToPropertyInspector") {
                    const resolve = waiting[message.payload.event];
                    delete waiting[message.payload.event];
                    if (resolve) resolve(message.payload);
                }
            };
        }
    };
})();

/** Shows TasksBar's error (e.g. it isn't running) under the fields, or hides it. */
function showError(text) {
    const box = document.getElementById("error");
    box.textContent = text || "";
    box.style.display = text ? "block" : "none";
}

// Called by Stream Deck when the panel opens
function connectElgatoStreamDeckSocket(port, uuid, registerEvent, info, actionInfo) {
    TB.connect(port, uuid, registerEvent, info, actionInfo);
}
