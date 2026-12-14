import { createChildAvatar, avatarOptions } from "../components/childAvatar.js";
import { clearMain, statusInfo, formatUpdatedAt, element } from "../components/helpers.js";

const ICONS = {
    list: `<svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2"
        stroke-linecap="round" aria-hidden="true">
        <path d="M4 5h2 M10 5h10 M4 12h2 M10 12h10
                 M4 19h2 M10 19h10"/>
    </svg>`,

    grid: `<svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2"
        aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>`,

    trash: `<svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.7"
        stroke-linecap="round" stroke-linejoin="round"
        aria-hidden="true">
        <path d="M4 7h16 M9 7V4h6v3
                 M6 7l1 14h10l1-14 M10 11v6 M14 11v6"/>
    </svg>`
};

function iconButton(icon, label, className) {
    const button = element("button", className);

    button.type = "button";
    button.innerHTML = ICONS[icon];
    button.title = label;
    button.setAttribute("aria-label", label);

    return button;
}

export default function render(children = [], handlers = {}) {
    const main = clearMain();

    const page = element("div", "family-children-page");
    const toolbar = element("div", "family-children-toolbar");
    const heading = element("div", "family-children-heading");

    heading.append(
        element("h1", "", "Children"),
        element(
            "p",
            "muted",
            `${children.length} ${children.length === 1 ? "child" : "children"}`
        )
    );

    const grid = element("div", "family-children-grid");
    const controls = element("div", "family-view-controls");

    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Display layout");

    const listButton = iconButton(
        "list", "List view", "family-view-button"
    );

    const gridButton = iconButton(
        "grid", "Grid view", "family-view-button"
    );

    function applyLayout(layout) {
        grid.dataset.layout = layout;
        listButton.setAttribute("aria-pressed", layout === "list");
        gridButton.setAttribute("aria-pressed", layout === "grid");
    }

    let layout = window.matchMedia("(max-width: 760px)").matches
        ? "list"
        : "grid";

    try {
        const saved = localStorage.getItem("m3gan-children-layout");

        if (saved === "list" || saved === "grid") {
            layout = saved;
        }
    } catch (error) {
        console.warn(error);
    }

    function selectLayout(value) {
        applyLayout(value);

        try {
            localStorage.setItem("m3gan-children-layout", value);
        } catch (error) {
            console.warn(error);
        }
    }

    listButton.addEventListener("click", () => selectLayout("list"));
    gridButton.addEventListener("click", () => selectLayout("grid"));

    applyLayout(layout);

    controls.append(listButton, gridButton);
    const pageHeading = element("div", "location-heading");
    const back = element("button", "location-back", "←");

    back.type = "button";
    back.setAttribute("aria-label", "Back to Dashboard");
    back.addEventListener("click", () => handlers.onBack?.());

    pageHeading.append(back, heading);
    toolbar.append(pageHeading, controls);

    if (children.length === 0) {
        grid.append(
            element("section", "panel family-empty", "No children added yet.")
        );
    }


    if (children.length) {
        const tableHeader = element("div", "family-table-header");

        tableHeader.innerHTML = `
            <div class="family-table-columns">
                <span></span>
                <div class="family-table-fields">
                    <span>Name</span>
                    <span>Age</span>
                    <span>Location</span>
                    <span>Last update</span>
                </div>
                <span>Status</span>
            </div>
            <span></span>
        `;

        grid.append(tableHeader);
    }

    const childCards = new Map();

    children.forEach(child => {
        const card = createChildCard(child, handlers);
        childCards.set(child.id, card);
        grid.append(card);
    });

    page.append(toolbar, createAddChildForm(handlers), grid);
    main.append(page);

    let refreshTimer;
    let refreshFailed = false;

    const refreshNotice = element(
        "p",
        "overview-connection-warning",
        "Updates unavailable. Locations and statuses may be out of date."
    );

    refreshNotice.setAttribute("role", "status");
    refreshNotice.hidden = true;

    function isActive() {
        return page.isConnected &&
            location.pathname === "/children";
    }

    async function refreshChildren() {
        if (!isActive()) return;

        try {
            const updatedChildren = await handlers.onRefresh();

            if (!isActive()) return;

            for (const child of updatedChildren) {
                const card = childCards.get(child.id);
                if (!card) continue;

                updateChildCard(card, child);
            }

            refreshFailed = false;
            refreshNotice.hidden = true;

        } catch (error) {
            if (!refreshFailed && isActive()) {
                console.error("Children refresh failed:", error);
            }
            refreshFailed = true;

            if (isActive()) {
                refreshNotice.hidden = false;
            }

        } finally {
            if (isActive()) {
                refreshTimer = setTimeout(refreshChildren, 2000);
            }
        }
    }

    if (typeof handlers.onRefresh === "function") {
        refreshTimer = setTimeout(refreshChildren, 2000);
    }

    const observer = new MutationObserver(() => {
        if (page.isConnected) return;

        observer.disconnect();
        clearTimeout(refreshTimer);
    });

    toolbar.after(refreshNotice);
    observer.observe(main, { childList: true });
}

function locationActionLabel(card, hasPosition) {
    if (hasPosition) return "View location";

    return card.dataset.setupZones === "false"
        ? "Assign safe zones"
        : "Set up location";
}

function updateChildCard(card, child) {
    const status = statusInfo(child.status, child);
    const hasPosition =
        Number.isFinite(child.lat) &&
        Number.isFinite(child.lng);

    card.className =
        "panel family-child-card " + status.className;

    card.dataset.needsLocation = String(!hasPosition);

    card.querySelector(".status-badge").textContent =
        status.label;

    card.querySelector(".family-child-place").textContent =
        hasPosition ? child.location ?? "Unknown" : "—";

    card.querySelector(".family-child-updated").textContent =
        hasPosition ? formatUpdatedAt(child.updatedAt) : "—";

    card.querySelector(".family-child-details").textContent =
        locationActionLabel(card, hasPosition);
}

function createChildCard(child, handlers) {
    const status = statusInfo(child.status, child);

    const card = element(
        "article",
        `panel family-child-card ${status.className}`
    );

    const open = element("button", "family-child-open");
    open.type = "button";


const avatar = createChildAvatar(child, "family-child-avatar");

    const identity = element("span", "family-child-identity");

    const hasPosition =
        Number.isFinite(child.lat) &&
        Number.isFinite(child.lng);

    identity.append(
        element("strong", "family-child-name", child.name),
        element("span", "family-child-age", `${child.age} yrs`),
        element(
            "span",
            "family-child-place",
            hasPosition
                ? child.location ?? "Unknown"
                : "—"
        )
    );


    const updated = formatUpdatedAt(child.updatedAt);

    identity.append(element(
        "span",
        "family-child-updated",
        hasPosition ? updated : "—"
    ));

    card.dataset.needsLocation = String(!hasPosition);
    card.dataset.setupZones = String(
        handlers.setupZones?.get(child.id) ?? "unknown"
    );

    const badge = element("span", "status-badge", status.label);


    open.append(
        avatar,
        identity,
        badge,
        element(
            "span",
            "family-child-details",
            locationActionLabel(card, hasPosition)
        )
    );

    open.addEventListener("click", () => {
        if (card.dataset.needsLocation === "true") {
            if (card.dataset.setupZones === "false") {
                handlers.onManageZones();
            } else {
                openLocationSetup(child, handlers, card);
            }
        } else {
            handlers.onOpen?.(child);
        }
    });

    const manage = element("button", "family-remove family-manage", "⋮");
    manage.type = "button";
    manage.title = `Manage ${child.name}`;
    manage.setAttribute("aria-label", `Manage ${child.name}`);

    const menu = element("div", "panel family-child-actions");
    menu.setAttribute("popover", "auto");
    manage.popoverTargetElement = menu;

    const edit = element("button", "family-action", "Edit child");
    const remove = element(
        "button",
        "family-action family-action-danger",
        "Remove child"
    );

    edit.type = "button";
    remove.type = "button";

    const viewLocation = element(
        "button", "family-action", "View location"
    );
    viewLocation.type = "button";
    viewLocation.hidden = true;

    viewLocation.addEventListener("click", () => {
        menu.hidePopover();
        handlers.onOpen?.(child);
    });

    menu.append(viewLocation, edit, remove);

    menu.addEventListener("beforetoggle", event => {
        if (event.newState !== "open") return;

        viewLocation.hidden =
            card.dataset.needsLocation !== "true";

        const rect = manage.getBoundingClientRect();

        const margin = 12;
        const viewportWidth = document.documentElement.clientWidth;
        const menuWidth = Math.min(190, viewportWidth - margin * 2);

        const left = Math.max(
            margin,
            Math.min(
                rect.right - menuWidth,
                viewportWidth - menuWidth - margin
            )
        );

        menu.style.left = left + "px";
        menu.style.right = "auto";

        if (window.innerHeight - rect.bottom > 120) {
            menu.style.top = `${rect.bottom + 6}px`;
            menu.style.bottom = "auto";
        } else {
            menu.style.top = "auto";
            menu.style.bottom =
                `${window.innerHeight - rect.top + 6}px`;
        }
    });

    const dialog = createEditDialog(child, handlers);

    edit.addEventListener("click", () => {
        menu.hidePopover();
        dialog.showModal();
    });

    const removeDialog = element("dialog", "panel safe-zone-dialog");
    const removeTitle = element("h2", "", "Remove " + child.name + "?");

    removeTitle.id = "remove-child-title-" + child.id;
    removeDialog.setAttribute("aria-labelledby", removeTitle.id);

    const removeMessage = element(
        "p", "muted",
        "Associated routes and event history will also be deleted. " +
        "Safe zone assignments will be removed. This action cannot be undone."
    );

    const errorMessage = element("p", "safe-zone-feedback");
    errorMessage.setAttribute("role", "alert");
    errorMessage.hidden = true;

    const confirmRemove = element("button", "btn btn-danger", "Remove child");
    const cancelRemove = element("button", "btn", "Cancel");

    confirmRemove.type = "button";
    cancelRemove.type = "button";

    let removing = false;

    cancelRemove.addEventListener("click", () => {
        if (!removing) removeDialog.close();
    });

    confirmRemove.addEventListener("click", async () => {
        if (removing) return;

        removing = true;
        confirmRemove.disabled = true;
        cancelRemove.disabled = true;
        confirmRemove.textContent = "Removing...";
        errorMessage.hidden = true;

        try {
            await handlers.onRemove(child);

            if (removeDialog.isConnected) {
                removeDialog.close();
            }
        } catch (error) {
            errorMessage.textContent =
                "Unable to remove the child. Please try again.";
            errorMessage.hidden = false;
            console.error(error);
        } finally {
            removing = false;
            confirmRemove.disabled = false;
            cancelRemove.disabled = false;
            confirmRemove.textContent = "Remove child";
        }
    });

    removeDialog.addEventListener("cancel", event => {
        if (removing) event.preventDefault();
    });

    const removeActions = element("div", "safe-zone-dialog-actions");
    removeActions.append(confirmRemove, cancelRemove);

    removeDialog.append(
        removeTitle,
        removeMessage,
        errorMessage,
        removeActions
    );

    remove.addEventListener("click", () => {
        menu.hidePopover();
        errorMessage.hidden = true;
        removeDialog.showModal();
        cancelRemove.focus();
    });

    card.append(open, manage, menu, dialog, removeDialog);

    return card;
}

async function openLocationSetup(child, handlers, card) {
    if (card.querySelector(".location-setup-dialog")) return;

    const dialog = element(
        "dialog", "panel safe-zone-dialog location-setup-dialog"
    );

    const title = element(
        "h2", "", "Set up location"
    );

    title.id = "location-setup-title-" + child.id;
    dialog.setAttribute("aria-labelledby", title.id);

    const description = element(
        "p", "muted",
        "Choose a starting location for simulated tracking."
    );

    const form = element("form", "safe-zone-form");
    const field = element("label", "field", "Starting location");
    const select = element("select", "input");

    select.required = true;

    const placeholder = element("option", "", "Select safe zone");
    placeholder.value = "";
    select.append(placeholder);

    field.append(select);
    field.hidden = true;

    const feedback = element(
        "p", "muted", "Loading safe zones..."
    );
    feedback.setAttribute("role", "status");

    const actions = element("div", "safe-zone-dialog-actions");

    const cancel = element("button", "btn", "Cancel");
    cancel.type = "button";

    const save = element("button", "btn btn-primary", "Set location");
    save.type = "submit";
    save.disabled = true;
    save.hidden = true;

    const manage = element(
        "button", "btn btn-primary", "Manage safe zones"
    );
    manage.type = "button";
    manage.hidden = true;

    let saving = false;
    let zones = [];

    cancel.addEventListener("click", () => {
        if (!saving) dialog.close();
    });

    manage.addEventListener("click", () => {
        dialog.close();
        handlers.onManageZones();
    });

    select.addEventListener("change", () => {
        save.disabled = saving || !select.value;
        feedback.textContent = "";
    });

    dialog.addEventListener("cancel", event => {
        if (saving) event.preventDefault();
    });

    dialog.addEventListener("close", () => {
        dialog.remove();
    }, { once: true });

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (saving) return;

        const zone = zones.find(
            item => String(item.id) === select.value
        );

        if (!zone) return;

        saving = true;
        save.disabled = true;
        cancel.disabled = true;
        select.disabled = true;
        save.textContent = "Saving...";
        feedback.textContent = "";

        try {
            const updatedChild =
                await handlers.onSetInitialLocation(child.id, zone);

            if (!Number.isFinite(updatedChild?.lat) ||
                !Number.isFinite(updatedChild?.lng)) {
                throw new Error("Location unavailable.");
            }

            if (card.isConnected) {
                updateChildCard(card, updatedChild);
                dialog.close();
            }
        } catch (error) {
            feedback.textContent =
                "Unable to set location. Please try again.";
            console.error(error);
        } finally {
            saving = false;
            select.disabled = false;
            cancel.disabled = false;
            save.disabled = !select.value;
            save.textContent = "Set location";
        }
    });

    actions.append(save, manage, cancel);
    form.append(description, field, feedback, actions);
    dialog.append(title, form);

    card.append(dialog);
    dialog.showModal();

    try {
        zones = (await handlers.onGetZones(child.id)).filter(zone =>
            Number.isFinite(zone.lat) &&
            Number.isFinite(zone.lng)
        );

        if (!dialog.isConnected || !dialog.open) return;

        if (zones.length === 0) {
            description.hidden = true;
            feedback.textContent =
                "Assign a safe zone to " + child.name + " before setting a location.";
            manage.hidden = false;
            return;
        }

        for (const zone of zones) {
            const option = element("option", "", zone.name);
            option.value = zone.id;
            select.append(option);
        }

        feedback.textContent = "";
        field.hidden = false;
        save.hidden = false;

    } catch (error) {
        feedback.textContent =
            "Unable to load safe zones. Please try again.";
        console.error(error);
    }
}

function createAddChildForm(handlers) {
    const details = element("details", "family-add-child");

    const summary = element(
        "summary",
        "family-add-summary",
        "+ Add child"
    );

    const form = createChildForm({
        prefix: "child",
        submitLabel: "Add child",
        onSave: data => handlers.onAdd(data),
        onSuccess: () => {
            details.open = false;
        },

        onCancel: () => {
            details.open = false;
        },
        failureMessage: "Unable to add the child. Please try again."
    });

    details.append(summary, form);

    return details;
}

function createEditDialog(child, handlers) {
    const dialog = element("dialog", "panel family-edit-dialog");

    const title = element("h2", "", "Edit child");
    title.id = `edit-title-${child.id}`;

    dialog.setAttribute("aria-labelledby", title.id);

    const close = () => {
        if (dialog.isConnected && dialog.open) {
            dialog.close();
        }
    };

    const form = createChildForm({
        prefix: `edit-child-${child.id}`,
        child,
        submitLabel: "Save changes",
        onSave: data => handlers.onUpdate(child, data),
        onSuccess: close,
        onCancel: close,
        failureMessage: "Unable to save changes. Please try again."
    });

    dialog.addEventListener("cancel", event => {
        if (form.querySelector('[type="submit"]').disabled) {
            event.preventDefault();
        }
    });

    dialog.append(title, form);

    return dialog;
}

function createChildForm({
    prefix,
    child,
    submitLabel,
    onSave,
    onSuccess,
    onCancel,
    failureMessage
}) {
    const form = element("form", "panel family-add-form");

    form.innerHTML = `
        <div class="form-row">
            <label class="field" for="${prefix}-name">
                Name
                <input class="input"
                       id="${prefix}-name"
                       type="text"
                       minlength="2"
                       maxlength="64"
                       placeholder="e.g. Alex"
                       required>
            </label>

            <label class="field" for="${prefix}-age">
                Age
                <input class="input"
                       id="${prefix}-age"
                       type="number"
                       min="0"
                       max="17"
                       step="1"
                       placeholder="e.g. 10"
                       required>
            </label>
        </div>
    `;

    const nameInput = form.querySelector('input[type="text"]');
    const ageInput = form.querySelector('input[type="number"]');

    nameInput.defaultValue = child?.name ?? "";
    ageInput.defaultValue = child?.age ?? "";

    const submit = element(
        "button",
        "btn btn-primary",
        submitLabel
    );

    submit.type = "submit";

    const picker = element("fieldset", "family-avatar-picker");
    const legend = element("legend", "", "Choose an avatar (optional)");
    const options = element("div", "family-avatar-options");

    const avatarInput = document.createElement("input");
    avatarInput.type = "hidden";
    avatarInput.name = "avatarId";


    const initialAvatar = avatarOptions.some(
        option => option.id === child?.avatarId
    ) ? child.avatarId : "initial";

    const buttons = [];

    function selectAvatar(id) {
        avatarInput.value = id;

        buttons.forEach(button => {
            button.setAttribute(
                "aria-pressed",
                button.dataset.avatarId === id
            );
        });
    }

    avatarOptions.filter(option => option.id !== "initial").forEach(option => {
        const button = element("button", "family-avatar-option");

        button.type = "button";
        button.title = option.label;
        button.dataset.avatarId = option.id;
        button.setAttribute("aria-label", option.label);

        button.append(
            createChildAvatar(
                { name: "", avatarId: option.id },
                "family-avatar-preview"
            )
        );

        button.addEventListener("click", () => {
            selectAvatar(
                avatarInput.value === option.id
                    ? "initial"
                    : option.id
            );
        });

        buttons.push(button);
        options.append(button);
    });

    selectAvatar(initialAvatar);

    form.addEventListener("reset", () => {
        selectAvatar(initialAvatar);
    });

    picker.append(legend, options, avatarInput);
    form.append(picker);

    const actions = element("div", "family-form-actions");
    actions.append(submit);

    let cancel;

    if (onCancel) {
        cancel = element("button", "btn family-cancel", "Cancel");
        cancel.type = "button";

        cancel.addEventListener("click", () => {
            form.reset();
            nameInput.value = child?.name ?? "";
            ageInput.value = child?.age ?? "";
            errorMessage.textContent = "";
            onCancel();
        });

        actions.append(cancel);
    }

    const errorMessage = element("p", "family-form-error");
    errorMessage.setAttribute("role", "alert");

    form.append(actions, errorMessage);

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const name = nameInput.value.trim();
        const age = Number(ageInput.value);

        errorMessage.textContent = "";

        if (name.length < 2 || name.length > 64) {
            errorMessage.textContent =
                "Name must contain 2 to 64 characters.";
            return;
        }

        if (!ageInput.value || !Number.isInteger(age) || age < 0 || age > 17) {
            errorMessage.textContent =
                "Age must be a whole number between 0 and 17.";
            return;
        }

        submit.disabled = true;
        if (cancel) cancel.disabled = true;

        try {
            await onSave({
                name,
                age,
                avatarId: avatarInput.value
            });
            form.reset();
            onSuccess();
        } catch (error) {
            errorMessage.textContent = failureMessage;
            console.error(error);
        } finally {
            submit.disabled = false;
            if (cancel) cancel.disabled = false;
        }
    });

    return form;
}
