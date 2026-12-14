import { createMap } from "./map.js";
import { createChildAvatar } from "./childAvatar.js";

function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

export function createZoneDialog({
    zones,
    children,
    handlers,
    onSaved
}) {
    const dialog = element("dialog", "panel safe-zone-dialog zone-editor-dialog");

    const title = element("h2", "", "Add safe zone");
    title.id = "zone-dialog-title";

    dialog.setAttribute("aria-labelledby", title.id);

    const description = element(
        "p",
        "muted",
        "Choose a trusted place for your family."
    );

    const form = element("form", "safe-zone-form");
    const fields = element("fieldset", "safe-zone-fields");

    const nameLabel = element("label", "", "Zone name");

    const name = element("input");
    name.type = "text";
    name.required = true;
    name.minLength = 2;
    name.maxLength = 64;
    name.placeholder = "e.g. Swimming pool";

    nameLabel.append(name);

    const locationTitle = element("strong", "", "Location");

    const locationHint = element(
        "p",
        "muted location-map-hint",
        "Map locked"
    );

    const mapBox = element("div", "safe-zone-editor-map map-locked");

    const interactionButton = element(
        "button",
        "btn location-move",
        "Move map"
    );

    interactionButton.type = "button";
    interactionButton.disabled = true;
    interactionButton.setAttribute("aria-pressed", "false");

    const mapToolbar = element("div", "location-map-toolbar");

    mapToolbar.append(locationTitle, interactionButton);

    const centreButton = element(
        "button",
        "btn",
        "Use map centre"
    );

    centreButton.type = "button";
    centreButton.disabled = true;

    const positionInfo = element(
        "p",
        "muted",
        "No location selected."
    );

    positionInfo.setAttribute("role", "status");

    const radiusLabel = element("label", "", "Safety radius");

    const radiusValue = element(
        "output",
        "safe-zone-radius-value",
        "100 m"
    );

    const radius = element("input");
    radius.type = "range";
    radius.min = "10";
    radius.max = "1000";
    radius.step = "10";
    radius.value = "100";

    radiusLabel.append(radiusValue, radius);

    const familyTitle = element(
        "strong",
        "",
        "Assign children"
    );

    const family = element("div", "safe-zone-options");
    const childInputs = [];

    for (const child of children) {
        const label = element("label", "safe-zone-option");

        const input = element("input");
        input.type = "checkbox";
        input.value = String(child.id);

        childInputs.push(input);

        label.append(
            input,
            createChildAvatar(child, "overview-avatar"),
            element("span", "", child.name)
        );

        family.append(label);
    }

    if (!children.length) {
        family.append(
            element("p", "muted", "No children available.")
        );
    }

    const zoneDetails = element("fieldset", "safe-zone-details");

    zoneDetails.append(
        nameLabel,
        mapToolbar,
        mapBox,
        locationHint,
        centreButton,
        positionInfo,
        radiusLabel
    );

    fields.append(zoneDetails, familyTitle, family);

    const feedback = element("p", "safe-zone-feedback");
    feedback.setAttribute("role", "alert");
    feedback.hidden = true;

    const actions = element("div", "safe-zone-dialog-actions");

    const cancel = element("button", "btn", "Cancel");
    cancel.type = "button";

    const save = element(
        "button",
        "btn safe-zones-add",
        "Save zone"
    );

    save.type = "submit";

    actions.append(save, cancel);
    const scrollArea = element("div", "zone-editor-scroll-area");
    scrollArea.append(fields);

    form.append(scrollArea, feedback, actions);

    dialog.append(title, description, form);

    let map = null;
    let interactionEnabled = false;

    function setMapInteraction(enabled) {
        if (!map) return;

        interactionEnabled = enabled;

        const method = enabled ? "enable" : "disable";

        map.dragging[method]();
        map.touchZoom[method]();
        map.keyboard[method]();

        map.scrollWheelZoom.disable();
        map.doubleClickZoom.disable();
        map.boxZoom.disable();

        mapBox.classList.toggle("map-locked", !enabled);

        interactionButton.textContent = enabled
            ? "Lock map"
            : "Move map";

        interactionButton.setAttribute(
            "aria-pressed",
            String(enabled)
        );

        locationHint.textContent = enabled
            ? "Gestures enabled · tap to select location"
            : "Map locked";
    }

    interactionButton.addEventListener("click", () => {
        setMapInteraction(!interactionEnabled);
    });
    let preview = null;
    let pin = null;
    let selectedPosition = null;
    let savedZone = null;
    let editingZone = null;
    let associationsOnly = false;
    let pendingActions = [];
    let busy = false;

    function showFeedback(message) {
        feedback.textContent = message;
        feedback.hidden = !message;
    }

    function releaseMap() {
        map?.remove();

        map = null;
        preview = null;
        pin = null;
    }

    function updatePreview() {
        if (!map || !selectedPosition) return;

        const position = [
            selectedPosition.lat,
            selectedPosition.lng
        ];

        if (!preview) {
            preview = window.L.circle(position, {
                radius: Number(radius.value),
                color: "#315eb9",
                fillColor: "#315eb9",
                weight: 2,
                fillOpacity: 0.18,
                interactive: false
            }).addTo(map);

            pin = window.L.circleMarker(position, {
                radius: 5,
                color: "#315eb9",
                fillColor: "#315eb9",
                fillOpacity: 1,
                interactive: false
            }).addTo(map);
        } else {
            preview.setLatLng(position);
            preview.setRadius(Number(radius.value));
            pin.setLatLng(position);
        }
    }

    function selectPosition(position) {
        if (busy || savedZone) return;

        const lat = position.lat;
        const lng = position.wrap().lng;

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            Math.abs(lat) > 90 ||
            Math.abs(lng) > 180
        ) {
            showFeedback("Select a valid location on the map.");
            return;
        }

        selectedPosition = { lat, lng };

        positionInfo.textContent = "Location selected.";
        showFeedback("");

        updatePreview();
    }

    radius.addEventListener("input", () => {
        radiusValue.textContent = radius.value + " m";
        updatePreview();
    });

    centreButton.addEventListener("click", () => {
        if (map) selectPosition(map.getCenter());
    });

    function open(zone = null, manageChildren = false) {
        if (dialog.open) return;

        form.reset();

        editingZone = zone;
        associationsOnly = Boolean(zone && manageChildren);

        const showChildren = !zone || associationsOnly;

        familyTitle.hidden = !showChildren;
        family.hidden = !showChildren;

        for (const input of childInputs) {
            input.disabled = !showChildren;
        }

        fields.disabled = false;
        zoneDetails.hidden = associationsOnly;
        zoneDetails.disabled = associationsOnly;

        dialog.classList.toggle(
            "associations-only",
            associationsOnly
        );
        savedZone = null;
        pendingActions = [];
        busy = false;

        title.textContent = associationsOnly
            ? "Manage children"
            : zone
                ? "Edit safe zone"
                : "Add safe zone";

        description.textContent = associationsOnly
            ? "Choose the children assigned to " + zone.name + "."
            : zone
                ? "Update the name, location and safety radius of this zone."
                : "Choose a trusted place for your family.";

        name.value = zone?.name ?? "";

        const initialRadius = zone?.radius ?? 100;

        radius.min = String(Math.min(10, initialRadius));
        radius.max = String(Math.max(1000, initialRadius));
        radius.step = initialRadius % 10 === 0 ? "10" : "any";
        radius.value = String(initialRadius);

        radiusValue.textContent = radius.value + " m";

        selectedPosition = zone
            ? { lat: zone.lat, lng: zone.lng }
            : null;

        positionInfo.textContent = zone
            ? "Location selected."
            : "No location selected.";

        for (const input of childInputs) {
            input.checked = zone?.childIds.includes(
                Number(input.value)
            ) ?? false;
        }

        centreButton.disabled = true;
        interactionButton.disabled = true;
        cancel.disabled = false;
        save.disabled = false;
        cancel.textContent = "Cancel";
        save.textContent = zone ? "Save changes" : "Save zone";

        showFeedback("");
        mapBox.replaceChildren();

        dialog.showModal();
        scrollArea.scrollTop = 0;

        if (associationsOnly) return;

        requestAnimationFrame(() => {
            if (!dialog.open || !dialog.isConnected) return;

            try {
                map = createMap(mapBox, {
                    zones: zones.filter(
                        item => item.id !== editingZone?.id
                    ),
                    markers: [],
                    center: selectedPosition,
                    zoom: 15
                });

                if (!map) {
                    showFeedback("Map temporarily unavailable.");
                    return;
                }

                map.invalidateSize({
                    animate: false,
                    pan: false
                });

                map.on("click", event => {
                    if (interactionEnabled) {
                        selectPosition(event.latlng);
                    }
                });

                setMapInteraction(false);

                interactionButton.disabled = false;
                centreButton.disabled = false;

                if (selectedPosition) {
                    updatePreview();

                    map.fitBounds(preview.getBounds(), {
                        padding: [30, 30],
                        maxZoom: 16,
                        animate: false
                    });
                }
            } catch (error) {
                showFeedback("Map temporarily unavailable.");
                console.error(error);
            }
        });
    }

    cancel.addEventListener("click", () => {
        if (!busy) dialog.close();
    });

    dialog.addEventListener("cancel", event => {
        if (busy) event.preventDefault();
    });

    dialog.addEventListener("close", () => {
        const saved = savedZone !== null;

        releaseMap();

        if (saved && dialog.isConnected) {
            onSaved?.();
        }
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (busy) return;

        if (!savedZone && !associationsOnly) {
            if (name.value.trim().length < 2) {
                showFeedback("Zone name must contain 2 to 64 characters.");
                return;
            }

            if (!selectedPosition) {
                showFeedback("Select a location on the map before saving.");
                return;
            }
        }

        busy = true;

        fields.disabled = true;
        save.disabled = true;
        cancel.disabled = true;
        save.textContent = "Saving...";

        showFeedback("");

        try {
            if (!savedZone) {
                const previousIds = [...(editingZone?.childIds ?? [])];

                const selectedIds = editingZone && !associationsOnly
                    ? previousIds
                    : childInputs
                        .filter(input => input.checked)
                        .map(input => Number(input.value));

                pendingActions = [
                    ...selectedIds
                        .filter(id => !previousIds.includes(id))
                        .map(id => ({ id, assign: true })),

                    ...previousIds
                        .filter(id => !selectedIds.includes(id))
                        .map(id => ({ id, assign: false }))
                ];

                if (associationsOnly) {
                    savedZone = editingZone;
                } else {
                    const data = {
                        name: name.value.trim(),
                        lat: selectedPosition.lat,
                        lng: selectedPosition.lng,
                        radius: Number(radius.value)
                    };

                    savedZone = editingZone
                        ? await handlers.onUpdateZone(editingZone.id, data)
                        : await handlers.onAddZone(data);
                }
            }

            // Only retry associations that failed.
            const results = await Promise.allSettled(
                pendingActions.map(action =>
                    action.assign
                        ? handlers.onAssignChild(savedZone.id, action.id)
                        : handlers.onRemoveChild(savedZone.id, action.id)
                )
            );

            pendingActions = pendingActions.filter(
                (_, index) => results[index].status === "rejected"
            );

            if (pendingActions.length) {
                throw new Error(
                    "Some child assignments could not be updated. Retry to complete the changes."
                );
            }

            if (dialog.isConnected && dialog.open) {
                dialog.close();
            }
        } catch (error) {
            showFeedback(error.message || "Unable to save the zone. Please try again.");
        } finally {
            busy = false;

            fields.disabled = Boolean(savedZone);

            save.disabled = false;
            cancel.disabled = false;

            save.textContent = savedZone
                ? "Retry assignments"
                : editingZone
                    ? "Save changes"
                    : "Save zone";

            cancel.textContent = savedZone
                ? "Close"
                : "Cancel";
        }
    });

    function dispose() {
        if (dialog.open) dialog.close();

        releaseMap();
    }

    return { dialog, open, dispose };
}
