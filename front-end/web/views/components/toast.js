

function getContainer() {
    let container = document.getElementById("toast-container");

    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        const header = document.querySelector("#app > header");

        if (header) {
            header.after(container);
        } else {
            document.body.append(container);
        }
    }

    return container;
}

export function showToast({ title, message, onClick }) {
    const toast = document.createElement("div");
    toast.className = "toast status-late";
    toast.setAttribute("role", "status");

    const heading = document.createElement("strong");
    heading.textContent = title;

    const text = document.createElement("p");
    text.textContent = message;

    toast.append(heading, text);

    toast.addEventListener("click", () => {
        toast.remove();
        onClick?.();
    });

    getContainer().append(toast);

    setTimeout(() => toast.remove(), 10 * 1000); // 10 seconds
}

// ---------- SOS: big modal in front of everything ----------

export function showAlert({ childId, title, message, onView }) {
    // A new SOS replaces the alert of the same child, instead of piling up
    document.querySelector(`.sos-alert[data-child-id="${childId}"]`)?.remove();

    const dialog = document.createElement("dialog");
    dialog.className = "sos-alert status-alert";
    dialog.dataset.childId = childId;
    dialog.setAttribute("role", "alertdialog");

    const icon = document.createElement("div");
    icon.className = "sos-alert-icon";
    icon.textContent = "SOS";

    const heading = document.createElement("h2");
    heading.textContent = title;

    const text = document.createElement("p");
    text.textContent = message;

    const actions = document.createElement("div");
    actions.className = "sos-alert-actions";

    const viewButton = document.createElement("button");
    viewButton.type = "button";
    viewButton.className = "sos-alert-view";
    viewButton.textContent = "View location";

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "sos-alert-close";
    closeButton.textContent = "Dismiss";

    actions.append(viewButton, closeButton);
    dialog.append(icon, heading, text, actions);

    viewButton.addEventListener("click", () => {
        dialog.close();
        onView?.();
    });

    closeButton.addEventListener("click", () => dialog.close());

    dialog.addEventListener("close", () => dialog.remove());

    document.body.append(dialog);
    dialog.showModal();
    viewButton.focus();
}