import { apiRequest } from "./apiClient.js"

async function getChildren() {
    return apiRequest("/children")
}

async function getChild(id) {
    try {
        return await apiRequest(`/children/${id}`)
    } catch (error) {
        if (error.status === 404) {
            return null
        }

        throw error
    }
}

async function addChild({ name, age, avatarId = "initial" }) {
    return apiRequest("/children", {
        method: "POST",
        body: JSON.stringify({ name, age, avatarId })
    })
}

async function updateChild(id, { name, age, avatarId }) {
    return apiRequest(`/children/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name, age, avatarId })
    })
}

async function removeChild(id) {
    return apiRequest(`/children/${id}`, {
        method: "DELETE"
    })
}

async function getChildEvents(id) {
    return apiRequest(`/children/${id}/events`)
}

export default {
    getChildren,
    getChild,
    addChild,
    updateChild,
    removeChild,
    getChildEvents
}
