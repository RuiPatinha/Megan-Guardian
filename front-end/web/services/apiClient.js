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

// Every error from the API has a message that can be shown to the user
async function errorFrom(response) {
    const body = await response.json().catch(() => null)
    const error = new Error(body?.message ?? "Something went wrong. Please try again.")
    error.status = response.status
    return error
}

async function send(path, options) {
    try {
        return await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            credentials: "include",
            headers: {
                Accept: "application/json",
                ...(options.body ? { "Content-Type": "application/json" } : {}),
                ...await csrfHeader(options.method),
                ...options.headers
            }
        })
    } catch (error) {
        throw new Error("M3GAN cannot reach the server. Please try again.", { cause: error })
    }
}

export async function apiRequest(path, options = {}) {
    const response = await send(path, options)

    if (response.status === 401) {
        window.dispatchEvent(new Event("not-logged-in"))
    }

    if (!response.ok) {
        throw await errorFrom(response)
    }

    if (response.status === 204) {
        return null
    }

    const body = await response.text()
    return body === "" ? null : JSON.parse(body)
}
