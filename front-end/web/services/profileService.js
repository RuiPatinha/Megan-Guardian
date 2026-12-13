import { parent } from "../fakeData.js";

export function getProfile() {
    return { ...parent };
}

export function updateProfile(data) {
    const name = data.name.trim();
    const email = data.email.trim();

    if (name.length < 2) {
        throw new Error("Please enter a valid name.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please enter a valid email address.");
    }

    parent.name = name;
    parent.email = email;

    return getProfile();
}
