import render from "../views/pages/safeZones.js";
import zonesService from "../services/zonesServices.js";
import childrenService from "../services/childrenService.js";
import router from "../router.js";

export async function init() {
    try {
        const [zones, children] = await Promise.all([
            zonesService.getZones(),
            childrenService.getChildren()
        ]);

        if (location.pathname !== "/safezones") return;

        render(zones, children, {
            onBack: () => router.navigateTo("/"),
            onAddZone: data => zonesService.addZone(data),
            onUpdateZone: (id, data) =>
                zonesService.updateZone(id, data),
            onRemoveZone: id => zonesService.removeZone(id),
            onAssignChild: (zoneId, childId) =>
                zonesService.addChildToZone(zoneId, childId),
            onRemoveChild: (zoneId, childId) =>
                zonesService.removeChildFromZone(zoneId, childId),
            onRefresh: init
        });

    } catch (error) {
        if (location.pathname !== "/safezones") return;

        document.getElementById("main-content").textContent =
            "M3GAN could not load the safe zones.";

        console.error(error);
    }
}
