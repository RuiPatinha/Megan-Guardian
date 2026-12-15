import themeService from "./services/themeService.js";
import router from "./router.js";
import notificationService from "./services/notificationService.js";
import renderShell from "./views/layout.js";

window.addEventListener("DOMContentLoaded", () => {
    const root = document.getElementById("app");
    App(root);
});

function App(root) {
    themeService.init();
    renderShell(root);
    router.start();
    notificationService.start();
}