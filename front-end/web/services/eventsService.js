import { apiRequest } from "./apiClient.js";

// Unread SOS and late arrivals of the family, even the old ones
async function getAttention() {
    return apiRequest("/events/attention");
}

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
    getAttention,
    markAsRead,
    simulateSOS,
    resolveSOS
};
