import { API_BASE_URL } from "./apiConfig.js"

function csrfToken() {
    return document.cookie
        .split("; ")
        .find(cookie => cookie.startsWith("XSRF-TOKEN="))
        ?.split("=")[1]
}

// The server sends this token in a cookie and expects it back in every change (CSRF protection)
async function csrfHeader(method = "GET") {
    if (method === "GET") return {}

    // The logout deletes the token, and any GET brings a new one
    if (!csrfToken()) {
        await fetch(API_BASE_URL, { credentials: "include" })
    }

    return { "X-XSRF-TOKEN": decodeURIComponent(csrfToken() ?? "") }
}

export async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
            Accept: "application/json",
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...await csrfHeader(options.method),
            ...options.headers
        }
    })

    if (response.status === 401) {
        window.dispatchEvent(new Event("not-logged-in"))
    }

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
