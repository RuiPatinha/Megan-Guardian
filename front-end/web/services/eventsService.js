import { children, events } from "../fakeData.js";
import { sleep, nextId } from "./fakeServer.js";

// later: PATCH /api/events/{id} with { read: true }
async function markAsRead(id) {
    await sleep();

    const event = events.find(
        event => event.id === Number(id)
    );

    if (!event) {
        throw new Error("Event not found");
    }

    event.read = true;

    return event;
}

// later: POST /api/children/{id}/sos
async function simulateSOS(childId) {
    await sleep();

    const child = children.find(
        child => child.id === Number(childId)
    );

    if (!child) {
        throw new Error("Child not found");
    }

    const event = {
        id: nextId(events),
        childId: child.id,
        type: "ALERT",
        zone: null,
        time: new Date().toTimeString().slice(0, 5),
        read: false,
        late: false
    };

    events.push(event);

    events.sort((a, b) =>
        b.time.localeCompare(a.time) || b.id - a.id
    );

    return event;
}

export default {
    markAsRead,
    simulateSOS
};
