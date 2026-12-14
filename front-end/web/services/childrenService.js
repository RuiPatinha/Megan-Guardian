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

async function getChildZones(id) {
    return apiRequest(`/children/${id}/zones`)
}

async function setInitialLocation(id, { lat, lng }) {
    return apiRequest(`/children/${id}/locations`, {
        method: "POST",
        body: JSON.stringify({ lat, lng })
    })
}

async function startSimulation(id, toZoneId) {
    return apiRequest(`/children/${id}/simulation`, {
        method: "POST",
        body: JSON.stringify({ toZoneId })
    })
}

async function stopSimulation(id) {
    return apiRequest(`/children/${id}/simulation`, {
        method: "DELETE"
    })
}

async function getActiveTrip(id) {
    return apiRequest("/children/" + id + "/trips/active")
}

async function getTrips(id) {
    return apiRequest("/children/" + id + "/trips")
}

export default {
    getActiveTrip,
    getTrips,
    getChildren,
    getChild,
    addChild,
    updateChild,
    removeChild,
    getChildEvents,
    getChildZones,
    setInitialLocation,
    startSimulation,
    stopSimulation
}
