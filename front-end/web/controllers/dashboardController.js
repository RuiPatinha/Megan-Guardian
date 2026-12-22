import render from "../views/pages/dashboard.js";
import childrenService from "../services/childrenService.js";
import zonesService from "../services/zonesServices.js";
import eventsService from "../services/eventsService.js";
import router from "../router.js";

// The newest events of each child, plus the old ones that still need attention.
// The events are null when they could not be loaded.
async function getActivity(children) {
    const [attention, ...recent] = await Promise.allSettled([
        eventsService.getAttention(),
        ...children.map(child => childrenService.getChildEvents(child.id))
    ]);

    return children.map((child, index) => ({
        child,
        events: attention.status === "fulfilled" && recent[index].status === "fulfilled"
            ? [
                ...recent[index].value,
                ...attention.value.filter(event => event.childId === child.id)
            ]
            : null
    }));
}

export async function init() {
    try {
        const children = await childrenService.getChildren();

        const priority = children.find(child => child.status === "ALERT")
            ?? children.find(child => child.status === "LATE")
            ?? children[0];

        // Load activity for every child, not only the priority child.
        const [familyActivity, zones] = await Promise.all([
            getActivity(children),
            zonesService.getZones().catch(error => {
                console.error(error);
                return [];
            })
        ]);

        const priorityActivity = familyActivity.find(
            item => item.child.id === priority?.id
        );

        if (location.pathname !== "/") return;

        render(children, {
            onViewMap: child => router.navigateTo(`/children/${child.id}`),
            onTrips: () => router.navigateTo("/calendar"),
            onMarkAsRead: id => eventsService.markAsRead(id),
            onRefreshChild: id => childrenService.getChild(id),
            onRefresh: async () =>
                getActivity(await childrenService.getChildren())
        }, {
            priority,
            events: priorityActivity ? priorityActivity.events : [],
            familyActivity,
            zones
        });

    } catch (error) {
        if (location.pathname !== "/") return;

        document.getElementById("main-content").textContent =
            "M3GAN could not load the dashboard.";

        console.error(error);
    }
}
