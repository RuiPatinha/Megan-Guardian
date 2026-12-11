import { children, events } from "../fakeData.js";
import { sleep, nextId } from "./fakeServer.js";

// Temporary simulated SOS information until supported by the REST API.
function withReportedSOS(child) {
    return {
        ...child,
        sosReported: events.some(event =>
            event.childId === child.id &&
            event.type === "ALERT"
        )
    };
}

// later: GET /api/children using fetch() to a real server
async function getChildren() {
    await sleep();
    return children.map(withReportedSOS);
}

// later: GET /api/children/{id}
async function getChild(id) {
    await sleep();

    const child = children.find(
        child => child.id === Number(id)
    );

    return child ? withReportedSOS(child) : null;
}

// later: POST /api/children

async function addChild({ name, age, avatarId = "initial" }) {
    await sleep();

    const child = {
        id: nextId(children),
        name,
        age,
        avatarId,
        location: "Unknown",
        status: "SAFE",
        updatedAt: "—",
        lat: null,
        lng: null,
    };

    children.push(child);

    return child;
}

// later: PUT /api/children/{id}
async function updateChild(id, { name, age, avatarId }) {
    await sleep();

    const child = children.find(
        child => child.id === Number(id)
    );

    if (!child) {
        throw new Error("Child not found");
    }

    child.name = name;
    child.age = age;

    if (avatarId !== undefined) {
        child.avatarId = avatarId;
    }

    return child;
}

// later: DELETE /api/children/{id}
async function removeChild(id) {
    await sleep();

    const index = children.findIndex(
        child => child.id === Number(id)
    );

    if (index !== -1) children.splice(index, 1);
}

// later: GET /api/children/{id}/events
async function getChildEvents(id) {
    await sleep();

    return events.filter(
        event => event.childId === Number(id)
    );
}

export default {
    getChildren,
    getChild,
    addChild,
    updateChild,
    removeChild,
    getChildEvents
};
