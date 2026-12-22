import render from "../views/pages/login.js";
import authService from "../services/authService.js";
import router from "../router.js";

export function init() {
    const registering = location.pathname === "/register";

    render(registering, {
        onSubmit: data => enter(() =>
            registering ? authService.register(data) : authService.login(data)),
        onDemo: () => enter(authService.startDemo),
        onSwitch: () => router.navigateTo(registering ? "/login" : "/register")
    });
}

async function enter(request) {
    try {
        await request();
    } catch (error) {
        console.error(error);
        throw new Error(messageFor(error.status));
    }
    window.dispatchEvent(new Event("logged-in"));
}

function messageFor(status) {
    switch (status) {
        case 400: return "Please check your details and try again.";
        case 401: return "Wrong email or password.";
        case 409: return "This email already has an account.";
        default: return "M3GAN cannot reach the server. Please try again.";
    }
}
