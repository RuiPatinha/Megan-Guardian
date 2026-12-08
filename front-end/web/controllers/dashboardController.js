import render from "../views/pages/dashboard.js";
import childrenService from "../services/childrenService.js";
import router from "../router.js";

// / (or /dashboard) – one square per child
export async function init() {
    try {
        const children = await childrenService.getChildren();

        render(children, {
            // "View on map" → that child's page
            onViewMap: (child) => router.navigateTo(`/children/${child.id}`),
            // "Trips" → the routes page
            onTrips: () => router.navigateTo("/routes"),
        });
    } catch (error) {
        const main = document.getElementById("main-content");
        main.textContent = "M3GAN cannot reach the server. Try again later.";
        console.error(error);
    }
}