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
    await request();
    window.dispatchEvent(new Event("logged-in"));
}
