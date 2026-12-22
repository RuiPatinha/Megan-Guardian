import themeService from "./services/themeService.js";
import authService from "./services/authService.js";
import router from "./router.js";
import notificationService from "./services/notificationService.js";
import renderShell, { showMenu } from "./views/layout.js";
import { showToast } from "./views/components/toast.js";
import { button, clearMain, element } from "./views/components/helpers.js";

window.addEventListener("DOMContentLoaded", () => {
    const root = document.getElementById("app");
    App(root);
});

async function App(root) {
    themeService.init();
    renderShell(root, { onLogout: logout });
    showMenu(false);

    try {
        await authService.load();
    } catch (error) {
        console.error(error);
        showServerError();
        return;
    }

    window.addEventListener("logged-in", enter);
    window.addEventListener("not-logged-in", () => {
        // A wrong password also gives 401, but then nobody was logged in
        if (authService.getCurrent()) {
            authService.clear();
            leave();
        }
    });

    if (authService.getCurrent()) {
        showMenu(true);
        notificationService.start();
    }
    router.start();
}

function enter() {
    showMenu(true);
    router.navigateTo("/", true);
    notificationService.start();
}

function leave() {
    notificationService.stop();
    showMenu(false);
    router.navigateTo("/login", true);
}

async function logout() {
    try {
        await authService.logout();
        leave();
    } catch (error) {
        console.error(error);
        showToast({ title: "Unable to log out", message: "Check your connection and try again." });
    }
}

function showServerError() {
    const main = clearMain();
    main.append(
        element("p", "", "M3GAN cannot reach the server."),
        button("Try again", "btn btn-primary auth-retry", () => location.reload())
    );
}
