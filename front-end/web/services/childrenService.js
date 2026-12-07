import { children, events } from "../fakeData.js";
import { sleep, nextId } from "./fakeServer.js";

// later: GET /api/children using fetch() to a real server
async function getChildren() {
    await sleep();
    return children;
}

// later: GET /api/children/{id} 
async function getChild(id) {
    await sleep();
    return children.find((child) => child.id === Number(id)) ?? null;
}

// later: POST /api/children
async function addChild({ name, age }) {
    await sleep();
    const child = {
        id: nextId(children),
        name,
        age,
        location: "Unknown", // no tracker position yet
        status: "SAFE",
        updatedAt: "—",
        lat: null,
        lng: null,
    };
    children.push(child);
    return child;
}

// later: DELETE /api/children/{id}
async function removeChild(id) {
    await sleep();
    const index = children.findIndex((child) => child.id === Number(id));
    if (index !== -1) children.splice(index, 1);
}

// later: GET /api/children/{id}/events
async function getChildEvents(childId) {
    await sleep();
    return events.filter((event) => event.childId === Number(childId));
}

export default { getChildren, getChild, addChild, removeChild, getChildEvents };
