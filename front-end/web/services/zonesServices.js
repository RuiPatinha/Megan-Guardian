import { apiRequest } from "./apiClient.js"

function validateZone({ name, lat, lng, radius }) {
    if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 64
    ) {
        throw new Error("Name must have between 2 and 64 characters")
    }

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        throw new Error("Latitude must be between -90 and 90")
    }

    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
        throw new Error("Longitude must be between -180 and 180")
    }

    if (!Number.isFinite(radius) || radius <= 0) {
        throw new Error("Radius must be greater than 0")
    }
}

export async function getZones() {
    return apiRequest("/zones")
}

export async function getZone(id) {
    const zones = await getZones()
    const zone = zones.find(zone => zone.id === Number(id))

    if (!zone) {
        throw new Error("Zone not found")
    }

    return zone
}

export async function addZone({ name, lat, lng, radius }) {
    validateZone({ name, lat, lng, radius })

    return apiRequest("/zones", {
        method: "POST",
        body: JSON.stringify({
            name: name.trim(),
            lat,
            lng,
            radius
        })
    })
}

export async function updateZone(id, { name, lat, lng, radius }) {
    validateZone({ name, lat, lng, radius })

    return apiRequest(`/zones/${id}`, {
        method: "PUT",
        body: JSON.stringify({
            name: name.trim(),
            lat,
            lng,
            radius
        })
    })
}

export async function removeZone(id) {
    return apiRequest(`/zones/${id}`, {
        method: "DELETE"
    })
}

export async function addChildToZone(zoneId, childId) {
    return apiRequest(`/zones/${zoneId}/children/${childId}`, {
        method: "PUT"
    })
}

export async function removeChildFromZone(zoneId, childId) {
    return apiRequest(`/zones/${zoneId}/children/${childId}`, {
        method: "DELETE"
    })
}

export default {
    getZones,
    getZone,
    addZone,
    updateZone,
    removeZone,
    addChildToZone,
    removeChildFromZone
}
