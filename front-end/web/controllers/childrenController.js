import render from "../views/pages/children.js";
import childrenService from "../services/childrenService.js";
import router from "../router.js";

export async function init() {
    try {
        const children = await childrenService.getChildren();

        render(children, {
            onAdd: handleAdd,
            onUpdate: handleUpdate,
            onRemove: handleRemove,
            onOpen: handleOpen,
            onRefresh: () => childrenService.getChildren(),
            onBack: () => router.navigateTo("/"),
        });
    } catch (error) {
        const main = document.getElementById("main-content");
        main.textContent = "M3GAN cannot reach the server. Try again later.";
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
    const sure = window.confirm(`Remove ${child.name}?`);
    if (!sure) return;

    await childrenService.removeChild(child.id);
    init();
}

function handleOpen(child) {
    router.navigateTo(`/children/${child.id}`);
}
