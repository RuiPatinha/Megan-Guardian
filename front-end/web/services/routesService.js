import { apiRequest } from "./apiClient.js";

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

export async function getRoutes() {
    return apiRequest("/routes");
}

export async function getChildRoutes(id) {
    return apiRequest(`/children/${id}/routes`);
}

export async function addRoute(data) {
    return apiRequest("/routes", {
        method: "POST",
        body: JSON.stringify(routeData(data))
    });
}

export async function updateRoute(id, data) {
    return apiRequest(`/routes/${id}`, {
        method: "PUT",
        body: JSON.stringify(routeData(data))
    });
}

export async function removeRoute(id) {
    return apiRequest(`/routes/${id}`, {
        method: "DELETE"
    });
}

export default {
    getRoutes,
    getChildRoutes,
    addRoute,
    updateRoute,
    removeRoute
};
