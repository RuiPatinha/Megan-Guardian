import { children, events, zones, routes } from "../fakeData.js";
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

    if (index === -1) return;

    const childId = children[index].id;

    children.splice(index, 1);

    // Remove references to the deleted child.
    for (const zone of zones) {
        zone.childIds = zone.childIds.filter(
            id => id !== childId
        );
    }

    for (let i = events.length - 1; i >= 0; i--) {
        if (events[i].childId === childId) {
            events.splice(i, 1);
        }
    }

    for (let i = routes.length - 1; i >= 0; i--) {
        if (routes[i].childId === childId) {
            routes.splice(i, 1);
        }
    }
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
