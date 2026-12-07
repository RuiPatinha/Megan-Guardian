import render from "../views/pages/children.js";
import childrenService from "../services/childrenService.js";
import router from "../router.js";

export async function init() {
    try {
        const children = await childrenService.getChildren();

        render(children, {
            onAdd: handleAdd,
            onRemove: handleRemove,
            onOpen: handleOpen,
        });
    } catch (error) {
        const main = document.getElementById("main-content");
        main.textContent = "M3GAN cannot reach the server. Try again later.";
        console.error(error);
    }
}

async function handleAdd(newChild) {
    if (!newChild.name) return;
    await childService.addChild(newChild);
    init(); // redraw with the new list
}

async function handleRemove(child) {
    const sure = window.confirm(`Remove ${child.name}?`);
    if (!sure) return;

    await childService.removeChild(child.id);
    init();
}

function handleOpen(child) {
    router.navigate(`/children/${child.id}`);
}