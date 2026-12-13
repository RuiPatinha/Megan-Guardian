import render from "../views/pages/calendar.js";
import routesService from "../services/routesService.js";
import childrenService from "../services/childrenService.js";
import zonesService from "../services/zonesServices.js";
import router from "../router.js";

export async function init() {
    try {
        const [routes, children, zones] = await Promise.all([
            routesService.getRoutes(),
            childrenService.getChildren(),
            zonesService.getZones()
        ]);

        if (location.pathname !== "/calendar") return;

        render(routes, children, zones, {
            onBack: () => router.navigateTo("/"),
            onAddRoute: data => routesService.addRoute(data),
            onUpdateRoute: (id, data) =>
                routesService.updateRoute(id, data),
            onRemoveRoute: id => routesService.removeRoute(id),
            onRefresh: init
        });
    } catch (error) {
        if (location.pathname !== "/calendar") return;

        document.getElementById("main-content").textContent =
            "M3GAN could not load your calendar.";

        console.error(error);
    }
}
