import { children, zones, routes } from "../fakeData.js";
import { sleep, nextId } from "./fakeServer.js";

let nextZoneId = nextId(zones);

// Temporary validation for the simulated API.
function validateZone({ name, lat, lng, radius }) {
    if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 64
    ) {
        throw new Error("Name must have between 2 and 64 characters");
    }

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        throw new Error("Latitude must be between -90 and 90");
    }

    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
        throw new Error("Longitude must be between -180 and 180");
    }

    if (!Number.isFinite(radius) || radius <= 0) {
        throw new Error("Radius must be greater than 0");
    }
}

function findZone(id) {
    const zone = zones.find(
        zone => zone.id === Number(id)
    );

    if (!zone) {
        throw new Error("Zone not found");
    }

    return zone;
}

function findChild(id) {
    const child = children.find(
        child => child.id === Number(id)
    );

    if (!child) {
        throw new Error("Child not found");
    }

    return child;
}

// later: GET /api/zones
export async function getZones() {
    await sleep();

    return zones;
}

// later: GET /api/zones and find by ID
export async function getZone(id) {
    await sleep();

    return findZone(id);
}

// later: POST /api/zones
export async function addZone({ name, lat, lng, radius }) {
    await sleep();

    validateZone({ name, lat, lng, radius });

    const zone = {
        id: nextZoneId++,
        name: name.trim(),
        lat,
        lng,
        radius,
        childIds: []
    };

    zones.push(zone);

    return zone;
}

// later: PUT /api/zones/{zoneId}
export async function updateZone(id, { name, lat, lng, radius }) {
    await sleep();

    const zone = findZone(id);

    validateZone({ name, lat, lng, radius });

    zone.name = name.trim();
    zone.lat = lat;
    zone.lng = lng;
    zone.radius = radius;

    return zone;
}

// later: DELETE /api/zones/{zoneId}
export async function removeZone(id) {
    await sleep();

    const zone = findZone(id);
    const index = zones.indexOf(zone);

    zones.splice(index, 1);

    // Remove scheduled routes that use the deleted zone.
    for (let i = routes.length - 1; i >= 0; i--) {
        if (
            routes[i].fromZoneId === zone.id ||
            routes[i].toZoneId === zone.id
        ) {
            routes.splice(i, 1);
        }
    }

    return zones;
}

// later: PUT /api/zones/{zoneId}/children/{childId}
export async function addChildToZone(zoneId, childId) {
    await sleep();

    const zone = findZone(zoneId);
    const child = findChild(childId);

    if (!zone.childIds.includes(child.id)) {
        zone.childIds.push(child.id);
    }

    return zone;
}

// later: DELETE /api/zones/{zoneId}/children/{childId}
export async function removeChildFromZone(zoneId, childId) {
    await sleep();

    const zone = findZone(zoneId);
    const child = findChild(childId);

    zone.childIds = zone.childIds.filter(
        id => id !== child.id
    );

    return zone;
}

export default {
    getZones,
    getZone,
    addZone,
    updateZone,
    removeZone,
    addChildToZone,
    removeChildFromZone
};
