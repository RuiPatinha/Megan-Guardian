import render from "../views/pages/children.js";
import childrenService from "../services/childrenService.js";
import router from "../router.js";

export async function init() {
    try {
        const children = await childrenService.getChildren();

        const setupZones = new Map(await Promise.all(
            children.filter(child =>
                !Number.isFinite(child.lat) ||
                !Number.isFinite(child.lng)
            ).map(async child => {
                try {
                    const zones =
                        await childrenService.getChildZones(child.id);

                    return [child.id, zones.some(zone =>
                        Number.isFinite(zone.lat) &&
                        Number.isFinite(zone.lng)
                    )];
                } catch (error) {
                    console.error(error);
                    return [child.id, null];
                }
            })
        ));

        if (location.pathname !== "/children") return;

        render(children, {
            onAdd: handleAdd,
            onUpdate: handleUpdate,
            onRemove: handleRemove,
            onOpen: handleOpen,
            setupZones,
            onGetZones: id => childrenService.getChildZones(id),
            onSetInitialLocation: (id, zone) =>
                childrenService.setInitialLocation(id, zone),
            onManageZones: () => router.navigateTo("/safezones"),
            onRefresh: () => childrenService.getChildren(),
            onBack: () => router.navigateTo("/"),
        });
    } catch (error) {
        if (location.pathname !== "/children") return;

        const main = document.getElementById("main-content");
        main.textContent = "Unable to load children. Check your connection and try again.";
        console.error(error);
    }
}

async function handleAdd(newChild) {
    if (!newChild.name) return;
    await childrenService.addChild(newChild);
    init(); // redraw with the new list
}

async function handleUpdate(child, updatedData) {
    await childrenService.updateChild(child.id, updatedData);
    await init();
}

async function handleRemove(child) {
    await childrenService.removeChild(child.id);
    init();
}

function handleOpen(child) {
    router.navigateTo(`/children/${child.id}`);
}
