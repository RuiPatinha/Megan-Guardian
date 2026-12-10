import render from "../views/pages/childrenLocation.js";
import childrenService from "../services/childrenService.js";
import router from "../router.js";
import zonesService from "../services/zonesServices.js";

export async function init() {
    const currentPath = location.pathname;

    try {
        const childId = router.getParams().id;
        const child = await childrenService.getChild(childId);

        const events = child
            ? await childrenService.getChildEvents(childId)
            : [];

        const zones = child
            ? (await zonesService.getZones()).filter(zone => zone.childIds.includes(child.id))
            : [];

        if (location.pathname !== currentPath) return;

        render(child, events, zones, {
            onBack: router.goBackFromChild
        });

    } catch (error) {
        if (location.pathname !== currentPath) return;

        const main = document.getElementById("main-content");

        main.textContent =
            "M3GAN cannot reach the server. Try again later.";

        console.error(error);
    }
}
