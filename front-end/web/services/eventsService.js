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

export default {
    markAsRead,
    simulateSOS
};
