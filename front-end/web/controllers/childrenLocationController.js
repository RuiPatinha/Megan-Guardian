import render from "../views/pages/childrenLocation.js";
import childrenService from "../services/childrenService.js";
import router from "../router.js";
import zonesService from "../services/zonesServices.js";

export async function init() {
    try {
        const childId = router.getParams().id;
        const child = await childrenService.getChild(childId);
    

        const events = child ? await childrenService.getChildEvents(childId) : [];
        const zones = child ? await zonesService.getZones() : [];

        render(child, events, zones, {
            onBack: handleBack,
        });
    } catch (error) {
        const main = document.getElementById("main-content");
        main.textContent = "M3GAN cannot reach the server. Try again later.";
        console.error(error);
    }

}

function handleBack() {
        router.navigateTo("/children");
    }