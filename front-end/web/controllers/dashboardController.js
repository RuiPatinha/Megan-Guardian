import render from "../views/pages/dashboard.js";
import childrenService from "../services/childrenService.js";
import zonesService from "../services/zonesServices.js";
import eventsService from "../services/eventsService.js";
import router from "../router.js";

export async function init() {
    try {
        const children = await childrenService.getChildren();

        const priority = children.find(child => child.status === "ALERT")
            ?? children.find(child => child.status === "LATE")
            ?? children[0];

        // Load activity for every child, not only the priority child.
        const results = await Promise.allSettled([
            ...children.map(child =>
                Promise.resolve().then(() =>
                    childrenService.getChildEvents(child.id)
                )
            ),
            Promise.resolve().then(() => zonesService.getZones())
        ]);

        const zonesResult = results.pop();

        const familyActivity = children.map((child, index) => ({
            child,
            events: results[index].status === "fulfilled"
                ? results[index].value
                : null
        }));

        const priorityActivity = familyActivity.find(
            item => item.child.id === priority?.id
        );

        if (location.pathname !== "/") return;

        render(children, {
            onViewMap: child => router.navigateTo(`/children/${child.id}`),
            onTrips: () => router.navigateTo("/calendar"),
            onMarkAsRead: id => eventsService.markAsRead(id),
            onRefreshChild: id => childrenService.getChild(id),
            onRefresh: async () => {
                const children = await childrenService.getChildren();
                const results = await Promise.allSettled(children.map(
                    child => childrenService.getChildEvents(child.id)
                ));
                return children.map((child, index) => ({
                    child,
                    events: results[index].status === "fulfilled"
                        ? results[index].value : null
                }));
            }
        }, {
            priority,
            events: priorityActivity ? priorityActivity.events : [],
            familyActivity,
            zones: zonesResult.status === "fulfilled"
                ? zonesResult.value
                : []
        });

    } catch (error) {
        if (location.pathname !== "/") return;

        document.getElementById("main-content").textContent =
            "M3GAN could not load the dashboard.";

        console.error(error);
    }
}
