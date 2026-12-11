import { children, zones, routes } from "../fakeData.js";
import { sleep, nextId } from "./fakeServer.js";

const WEEKDAYS = [
    "MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"
];

let nextRouteId = nextId(routes);

function findRoute(id) {
    const route = routes.find(
        route => route.id === Number(id)
    );

    if (!route) {
        throw new Error("Route not found");
    }

    return route;
}

// Temporary validation for the simulated API.
function validateRoute(data) {
    if (!children.some(child => child.id === data.childId)) {
        throw new Error("Child not found");
    }

    if (!zones.some(zone => zone.id === data.fromZoneId) ||
        !zones.some(zone => zone.id === data.toZoneId)) {
        throw new Error("Safe zone not found");
    }

    if (data.fromZoneId === data.toZoneId) {
        throw new Error("Departure and destination must be different");
    }

    if (!Number.isFinite(data.expectedMinutes) ||
        data.expectedMinutes <= 0) {
        throw new Error("Expected duration must be greater than zero");
    }

    if (!Number.isFinite(data.lateAfter) || data.lateAfter < 0) {
        throw new Error("Late tolerance cannot be negative");
    }

    if (!Array.isArray(data.schedule) || !data.schedule.length) {
        throw new Error("At least one schedule is required");
    }

    for (const entry of data.schedule) {
        if (!entry ||
            !Array.isArray(entry.days) ||
            !entry.days.length ||
            !entry.days.every(day => WEEKDAYS.includes(day))) {
            throw new Error("Select valid days of the week");
        }

        if (typeof entry.time !== "string" ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(entry.time)) {
            throw new Error("Enter a valid departure time");
        }
    }
}

function routeData(data) {
    return {
        childId: data.childId,
        fromZoneId: data.fromZoneId,
        toZoneId: data.toZoneId,
        expectedMinutes: data.expectedMinutes,
        lateAfter: data.lateAfter,
        schedule: data.schedule.map(entry => ({
            days: [...new Set(entry.days)],
            time: entry.time
        }))
    };
}

// later: GET /api/routes
export async function getRoutes() {
    await sleep();

    return structuredClone(routes);
}

// later: GET /api/children/{id}/routes
export async function getChildRoutes(id) {
    await sleep();

    const childId = Number(id);

    if (!children.some(child => child.id === childId)) {
        throw new Error("Child not found");
    }

    return structuredClone(
        routes.filter(route => route.childId === childId)
    );
}

// later: POST /api/routes
export async function addRoute(data) {
    await sleep();

    validateRoute(data);

    const route = {
        id: nextRouteId++,
        ...routeData(data)
    };

    routes.push(route);

    return structuredClone(route);
}

// later: PUT /api/routes/{routeId}
export async function updateRoute(id, data) {
    await sleep();

    const route = findRoute(id);

    validateRoute(data);

    Object.assign(route, routeData(data));

    return structuredClone(route);
}

// later: DELETE /api/routes/{routeId}
export async function removeRoute(id) {
    await sleep();

    const route = findRoute(id);

    routes.splice(routes.indexOf(route), 1);
}

export default {
    getRoutes,
    getChildRoutes,
    addRoute,
    updateRoute,
    removeRoute
};
