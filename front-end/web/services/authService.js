import { apiRequest } from "./apiClient.js";

let current = null;

function getCurrent() {
    return current;
}

// Asks the server who is logged in. Null means nobody.
async function load() {
    try {
        current = await apiRequest("/auth/me");
    } catch (error) {
        if (error.status !== 401) throw error;
        current = null;
    }
    return current;
}

async function login({ email, password }) {
    current = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });
}

async function register({ name, email, password }) {
    current = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password })
    });
}

async function startDemo() {
    current = await apiRequest("/auth/demo", { method: "POST" });
}

async function logout() {
    try {
        await apiRequest("/auth/logout", { method: "POST" });
    } catch (error) {
        // 401: the session had already ended
        if (error.status !== 401) throw error;
    }
    current = null;
}

async function updateProfile({ name, email }) {
    current = await apiRequest("/auth/me", {
        method: "PUT",
        body: JSON.stringify({ name, email })
    });
    return current;
}

// Forgets the guardian when the server says that the session ended
function clear() {
    current = null;
}

export default {
    getCurrent,
    load,
    login,
    register,
    startDemo,
    logout,
    updateProfile,
    clear
};
