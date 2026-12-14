import { clearMain } from "../components/helpers.js";
import { createChildAvatar } from "../components/childAvatar.js";
import { createMap } from "../components/map.js";
import { createZoneDialog } from "../components/zoneDialog.js";

function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

function button(text, className, action) {
    const node = element("button", className, text);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
}

function hasPosition(zone) {
    return Number.isFinite(zone.lat) &&
        Number.isFinite(zone.lng);
}

function createZoneCard(zone, children, onSelect, onEdit, onDelete, onManage) {
    const card = element("article", "safe-zone-card");

    const select = button("", "safe-zone-select", () => onSelect(zone));
    select.setAttribute("aria-pressed", "false");
    select.setAttribute("aria-label", "View " + zone.name + " on map");
    select.disabled = !hasPosition(zone);

    const icon = element("span", "safe-zone-symbol", "◎");
    icon.setAttribute("aria-hidden", "true");

    const identity = element("span", "safe-zone-identity");

    identity.append(
        element("strong", "", zone.name),
        element("span", "muted", zone.radius + " m radius")
    );

    const members = element("span", "safe-zone-members");

    const assigned = children.filter(child =>
        zone.childIds.includes(child.id)
    );

    for (const child of assigned) {
        const member = element("span", "safe-zone-member");

        member.title = child.name;
        member.setAttribute("aria-label", child.name);

        member.append(
            createChildAvatar(child, "overview-avatar")
        );

        members.append(member);
    }

    if (!assigned.length) {
        members.append(element("span", "muted", "Unassigned"));
    }

    select.append(icon, identity, members);
    const menu = element("details", "safe-zone-menu");

    const trigger = element("summary", "safe-zone-menu-trigger", "⋮");
    trigger.setAttribute("aria-label", "Manage " + zone.name);

    const options = element("div", "safe-zone-menu-options");

    const edit = button("Edit zone", "", () => {
        menu.open = false;
        onEdit(zone);
    });

    const remove = button("Delete zone", "safe-zone-delete", () => {
        menu.open = false;
        onDelete(zone);
    });

    const manage = button("Manage children", "", () => {
        menu.open = false;
        onManage(zone);
    });

    options.append(edit, manage, remove);
    menu.append(trigger, options);

    // Keep the management menu inside the visible viewport.
    menu.addEventListener("toggle", () => {
        if (!menu.open) return;

        const list = menu.closest(".safe-zones-cards");

        list?.querySelectorAll(".safe-zone-menu[open]")
            .forEach(other => {
                if (other !== menu) other.open = false;
            });

        menu.classList.remove("opens-up");
        options.style.maxHeight = "";

        const bounds = trigger.getBoundingClientRect();
        const viewport = window.visualViewport;

        const top = viewport?.offsetTop ?? 0;
        const bottom = top +
            (viewport?.height ?? window.innerHeight);

        const spaceBelow = bottom - bounds.bottom - 8;
        const spaceAbove = bounds.top - top - 8;

        const opensUp =
            options.offsetHeight > spaceBelow &&
            spaceAbove > spaceBelow;

        menu.classList.toggle("opens-up", opensUp);

        const availableSpace = opensUp
            ? spaceAbove
            : spaceBelow;

        options.style.maxHeight =
            Math.max(0, availableSpace) + "px";
    });

    card.append(select, menu);

    return { card, select, zone };
}

export default function render(zones = [], children = [], handlers = {}) {
    const main = clearMain();

    const page = element("div", "safe-zones-page");
    page.dataset.view = "list";

    const toolbar = element("div", "safe-zones-toolbar");
    const heading = element("div", "location-heading safe-zones-heading");

    const back = button("←", "location-back", () => handlers.onBack?.());
    back.setAttribute("aria-label", "Back");

    const identity = element("div");

    identity.append(
        element("h1", "", "Safe Zones"),
        element("p", "muted", "Manage your family's trusted places.")
    );

    heading.append(back, identity);
    const addButton = button(
        "+ Add zone",
        "btn safe-zones-add",
        () => zoneDialog.open()
    );

    const zoneDialog = createZoneDialog({
        zones,
        children,
        handlers,
        onSaved: () => {
            if (!page.isConnected) return;

            addButton.disabled = true;
            handlers.onRefresh?.();
        }
    });

    const deleteDialog = element("dialog", "panel safe-zone-dialog");

    const deleteTitle = element("h2", "", "Delete safe zone?");
    deleteTitle.id = "delete-zone-title";

    deleteDialog.setAttribute("aria-labelledby", deleteTitle.id);

    const deleteMessage = element("p", "muted");

    const deleteFeedback = element("p", "safe-zone-feedback");
    deleteFeedback.setAttribute("role", "alert");
    deleteFeedback.hidden = true;

    let zoneToDelete = null;
    let deleting = false;

    const cancelDelete = button("Cancel", "btn", () => {
        if (!deleting) deleteDialog.close();
    });

    const confirmDelete = button(
        "Delete zone",
        "btn btn-danger",
        async () => {
            if (!zoneToDelete || deleting) return;

            deleting = true;
            cancelDelete.disabled = true;
            confirmDelete.disabled = true;
            confirmDelete.textContent = "Deleting...";
            deleteFeedback.hidden = true;

            try {
                await handlers.onRemoveZone(zoneToDelete.id);

                if (!page.isConnected) return;

                deleteDialog.close();
                handlers.onRefresh?.();

            } catch (error) {
                deleteFeedback.textContent =
                    "Unable to delete the zone. Please try again.";

                deleteFeedback.hidden = false;
            } finally {
                deleting = false;
                cancelDelete.disabled = false;
                confirmDelete.disabled = false;
                confirmDelete.textContent = "Delete zone";
            }
        }
    );

    const deleteActions = element(
        "div", "safe-zone-dialog-actions"
    );

    deleteActions.append(confirmDelete, cancelDelete);

    deleteDialog.append(
        deleteTitle,
        deleteMessage,
        deleteFeedback,
        deleteActions
    );

    deleteDialog.addEventListener("cancel", event => {
        if (deleting) event.preventDefault();
    });

    function openDeleteDialog(zone) {
        if (deleting || deleteDialog.open) return;

        zoneToDelete = zone;

        deleteMessage.textContent =
            'Are you sure you want to delete "' + zone.name +
            '"? Associated routes will also be deleted. Child assignments will be removed. This action cannot be undone.';

        deleteFeedback.hidden = true;
        deleteDialog.showModal();
        cancelDelete.focus();
    }

    toolbar.append(heading, addButton);

    const switcher = element("div", "safe-zones-switcher");

    const listButton = button("List", "btn", () => setView("list"));
    const mapButton = button("Map", "btn", () => setView("map"));

    switcher.append(listButton, mapButton);

    const layout = element("div", "safe-zones-layout");
    const listPanel = element("section", "panel safe-zones-list");

    const listHeading = element("div", "safe-zones-panel-heading");

    listHeading.append(
        element("h2", "", "My safe zones"),
        element("span", "safe-zones-count", String(zones.length))
    );

    const list = element("div", "safe-zones-cards");

    const mapPanel = element("section", "panel safe-zones-map-panel");
    const mapHeading = element("div", "safe-zones-panel-heading");

    const allButton = button("Show all", "btn", showAllZones);

    mapHeading.append(
        element("h2", "", "Safety coverage"),
        allButton
    );

    const mapBox = element("div", "safe-zones-map");

    const hint = element(
        "p",
        "muted safe-zones-map-hint",
        "Select a zone to view its safety radius."
    );

    hint.setAttribute("role", "status");

    mapPanel.append(mapHeading, mapBox, hint);

    const validZones = zones.filter(hasPosition);

    let activeMap = null;
    let selectedZone = null;
    let mapFailed = false;

    const cards = [];

    function updateSelection() {
        for (const entry of cards) {
            const selected = entry.zone.id === selectedZone?.id;

            entry.card.classList.toggle("is-selected", selected);
            entry.select.setAttribute("aria-pressed", String(selected));
        }
    }

    function setView(view) {
        page.dataset.view = view;

        listButton.setAttribute("aria-pressed", String(view === "list"));
        mapButton.setAttribute("aria-pressed", String(view === "map"));

        requestAnimationFrame(() => refreshMap(true));
    }

    function refreshMap(recenter = false) {
        if (!page.isConnected || !mapBox.clientWidth ||
            !mapBox.clientHeight || mapFailed) return;

        if (!validZones.length) {
            hint.textContent = "No safe zone locations available.";
            return;
        }

        try {
            const firstRender = !activeMap;

            if (firstRender) {
                activeMap = createMap(mapBox, {
                    zones: validZones,
                    markers: [],
                    center: validZones[0]
                });
            }

            if (!activeMap) {
                mapFailed = true;
                hint.textContent = "Map temporarily unavailable.";
                return;
            }

            activeMap.stop();

            activeMap.invalidateSize({
                animate: false,
                pan: false
            });

            if (!firstRender && !recenter) return;

            if (selectedZone) {
                const bounds = window.L.latLng(
                    selectedZone.lat,
                    selectedZone.lng
                ).toBounds(Math.max(selectedZone.radius * 2, 100));

                activeMap.fitBounds(bounds, {
                    padding: [30, 30],
                    maxZoom: 16,
                    animate: false
                });

                hint.textContent = selectedZone.name +
                    " · " + selectedZone.radius + " m safety radius";
            } else {
                activeMap.fitBounds(
                    validZones.map(zone => [zone.lat, zone.lng]),
                    {
                        padding: [40, 40],
                        maxZoom: 16,
                        animate: false
                    }
                );

                hint.textContent = "Select a zone to view its safety radius.";
            }
        } catch (error) {
            mapFailed = true;
            hint.textContent = "Map temporarily unavailable.";
            console.error(error);
        }
    }

    function focusZone(zone) {
        if (!hasPosition(zone)) return;

        selectedZone = zone;
        updateSelection();
        setView("map");

        if (window.matchMedia("(max-width: 800px)").matches) {
            page.scrollIntoView({ block: "start" });
        }
    }

    function showAllZones() {
        selectedZone = null;
        updateSelection();
        refreshMap(true);
    }

    for (const zone of zones) {
        const entry = createZoneCard(
            zone,
            children,
            focusZone,
            zone => zoneDialog.open(zone),
            openDeleteDialog,
            zone => zoneDialog.open(zone, true)
        );

        cards.push(entry);
        list.append(entry.card);
    }

    if (!zones.length) {
        list.append(element("p", "muted", "No safe zones added yet."));
    }

    allButton.disabled = !validZones.length;

    listPanel.append(listHeading, list);
    layout.append(listPanel, mapPanel);
    page.append(
        toolbar,
        switcher,
        layout,
        zoneDialog.dialog,
        deleteDialog
    );
    main.append(page);

    const resizeObserver = new ResizeObserver(() => refreshMap(true));
    resizeObserver.observe(mapBox);

    function closeMenusOnOutsideClick(event) {
        page.querySelectorAll(".safe-zone-menu[open]")
            .forEach(menu => {
                if (!menu.contains(event.target)) {
                    menu.open = false;
                }
            });
    }

    function closeMenusOnEscape(event) {
        if (event.key !== "Escape") return;

        const menu = page.querySelector(".safe-zone-menu[open]");

        if (!menu) return;

        menu.open = false;
        menu.querySelector("summary")?.focus();
        event.preventDefault();
    }

    document.addEventListener(
        "click", closeMenusOnOutsideClick, true
    );

    document.addEventListener(
        "keydown", closeMenusOnEscape
    );

    const cleanupObserver = new MutationObserver(() => {
        if (!page.isConnected) {
            resizeObserver.disconnect();
            cleanupObserver.disconnect();

            document.removeEventListener(
                "click", closeMenusOnOutsideClick, true
            );

            document.removeEventListener(
                "keydown", closeMenusOnEscape
            );

            activeMap?.remove();
            zoneDialog.dispose();
        }
    });

    cleanupObserver.observe(main, { childList: true });

    setView("list");
}
