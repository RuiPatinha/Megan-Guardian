import render from "../views/pages/childrenLocation.js";
import childrenService from "../services/childrenService.js";
import eventsService from "../services/eventsService.js";
import router from "../router.js";

async function getJourneys(id) {
    const [active, history] = await Promise.allSettled([
        childrenService.getActiveTrip(id),
        childrenService.getTrips(id)
    ]);
    return {
        active: active.status === "fulfilled" ? active.value : undefined,
        history: history.status === "fulfilled" ? history.value : undefined
    };
}

export async function init() {
    const currentPath = location.pathname;

    try {
        const childId = router.getParams().id;
        const child = await childrenService.getChild(childId);

        const events = child
            ? await childrenService.getChildEvents(childId)
            : [];

        const zones = child
            ? await childrenService.getChildZones(childId)
            : [];

        const journeys = child ? await getJourneys(childId) : {};

        if (location.pathname !== currentPath) return;

        render(child, events, zones, {
            onBack: router.goBackFromChild,
            onManageChildren: () =>
                router.navigateTo("/children"),

            onStartSimulation: (toZoneId) =>
                childrenService.startSimulation(childId, toZoneId),

            onStopSimulation: () =>
                childrenService.stopSimulation(childId),

            onRefresh: async () => {
                const updatedChild = await childrenService.getChild(childId);
                const updatedEvents = await childrenService.getChildEvents(childId);

                const journeys = await getJourneys(childId);
                return { updatedChild, updatedEvents, journeys };
            },
            onLoadOlder: before =>
                childrenService.getChildEvents(childId, before),

            onSimulateSOS: async () => {
                const event = await eventsService.simulateSOS(childId);
                const updatedChild = await childrenService.getChild(childId);

                return { event, updatedChild };
            },
            onResolveSOS: async () => {
                await eventsService.resolveSOS(childId);
                const updatedChild = await childrenService.getChild(childId);

                return { updatedChild };
            }
        }, journeys);

    } catch (error) {
        if (location.pathname !== currentPath) return;

        const main = document.getElementById("main-content");

        main.textContent =
            "M3GAN cannot reach the server. Try again later.";

        console.error(error);
    }
}
