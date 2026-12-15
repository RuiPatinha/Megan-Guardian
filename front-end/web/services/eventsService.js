import { apiRequest } from "./apiClient.js";

async function markAsRead(id) {
    return apiRequest(`/events/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ read: true })
    });
}

async function simulateSOS(childId) {
    return apiRequest(`/children/${childId}/sos`, {
        method: "POST"
    });
}

async function resolveSOS(childId) {
    return apiRequest(`/children/${childId}/sos`, {
        method: "DELETE"
    });
}

export default {
    markAsRead,
    simulateSOS,
    resolveSOS
};
