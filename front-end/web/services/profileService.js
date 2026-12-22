import authService from "./authService.js";

export function getProfile() {
    return { ...authService.getCurrent() };
}

export async function updateProfile(data) {
    const name = data.name.trim();
    const email = data.email.trim();

    if (name.length < 2) {
        throw new Error("Please enter a valid name.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please enter a valid email address.");
    }

    try {
        return await authService.updateProfile({ name, email });
    } catch (error) {
        throw new Error(error.status === 409
            ? "This email already has an account."
            : "Unable to save your profile. Please try again.");
    }
}
