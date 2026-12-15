import { API_BASE_URL } from "./apiConfig.js"

export async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            Accept: "application/json",
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers
        }
    })

    if (!response.ok) {
        const error = new Error(`API request failed: ${response.status}`)
        error.status = response.status
        throw error
    }

    if (response.status === 204) {
        return null
    }

    const body = await response.text()
    return body === "" ? null : JSON.parse(body)
}
