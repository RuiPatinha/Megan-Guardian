import render from "../views/pages/dashboard.js";
import childrenService from "../services/childrenService.js";
import zonesService from "../services/zonesServices.js";
import router from "../router.js";

export async function init() {
    try {
        const children = await childrenService.getChildren();

        const priority = children.find(child => child.status === "ALERT")
            ?? children.find(child => child.status === "LATE")
            ?? children[0];

        const [eventsResult, zonesResult] = await Promise.allSettled([
            Promise.resolve().then(() =>
                priority ? childrenService.getChildEvents(priority.id) : []
            ),
            Promise.resolve().then(() => zonesService.getZones())
        ]);

        if (location.pathname !== "/") return;

        render(children, {
            onViewMap: child => router.navigateTo(`/children/${child.id}`),
            onTrips: () => router.navigateTo("/routes")
        }, {
            priority,
            events: eventsResult.status === "fulfilled" ? eventsResult.value : null,
            zones: zonesResult.status === "fulfilled" ? zonesResult.value : []
        });

    } catch (error) {
        if (location.pathname !== "/") return;

        document.getElementById("main-content").textContent =
            "M3GAN could not load the dashboard.";

        console.error(error);
    }
}
