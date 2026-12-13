import { clearMain, statusInfo, formatUpdatedAt } from "../components/helpers.js";
import { createMap } from "../components/map.js";

function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

export default function render(child, events = [], zones = [], handlers = {}) {
    const main = clearMain();

    const page = element("div", "child-location-page");
    main.append(page);

    const back = element("button", "location-back", "←");
    back.type = "button";
    back.setAttribute("aria-label", "Back");
    back.addEventListener("click", () => handlers.onBack?.());

    if (!child) {
        page.append(
            back,
            element("p", "muted", "M3GAN cannot find this child.")
        );
        return;
    }

    const status = statusInfo(child.status, child);

    const heading = element(
        "div",
        `location-heading ${status.className}`
    );

    const identity = element("div", "location-identity");

    const name = element("div", "location-name");

    const statusBadge = element("span", "status-badge", status.label);

    name.append(
        element("h1", "", child.name),
        statusBadge
    );

    identity.append(
        name,
        element("p", "location-description", child.location ?? "Unknown"),
        element("p", "muted", `Updated at ${formatUpdatedAt(child.updatedAt)}`)
    );

    heading.append(back, identity);

    const content = element("div", "location-content");

    const mapPanel = element("section", "panel location-map-panel");
    const toolbar = element("div", "location-map-toolbar");

    const moveButton = element("button", "btn location-move", "Move map");
    moveButton.type = "button";
    moveButton.disabled = true;

    toolbar.append(
        element("h2", "", "Location"),
        moveButton
    );

    const mapBox = element("div", "map child-location-map map-locked");

    const hint = element(
        "p",
        "muted location-map-hint",
        "Simulated location · map locked"
    );

    mapPanel.append(toolbar, mapBox, hint);

    let activeMap = null;
    const activityEvents = [...events];
    let timeline = createTimeline(activityEvents);

    if (typeof handlers.onSimulateSOS === "function") {
        const simulateButton = element(
            "button", "btn btn-danger", "Simulate SOS"
        );

        simulateButton.type = "button";

        const demoHint = element(
            "p", "muted", "Demo only. No real emergency request is sent."
        );

        const feedback = element("p", "muted");
        feedback.setAttribute("role", "status");
        feedback.hidden = true;

        timeline.append(simulateButton, demoHint, feedback);

        simulateButton.addEventListener("click", async () => {
            simulateButton.disabled = true;
            feedback.hidden = false;
            feedback.textContent = "Creating simulated SOS...";

            try {
                const { event, updatedChild } = await handlers.onSimulateSOS();

                if (!page.isConnected) return;

                if (updatedChild) {
                    const nextStatus = statusInfo(
                        updatedChild.status, updatedChild
                    );

                    heading.className =
                        "location-heading " + nextStatus.className;

                    statusBadge.textContent = nextStatus.label;

                    activeMap?.updateChildStatus(updatedChild);
                }

                activityEvents.push(event);

                activityEvents.sort((a, b) =>
                    b.time.localeCompare(a.time) || b.id - a.id
                );

                const nextTimeline = createTimeline(activityEvents);

                feedback.textContent = "Simulated SOS created.";

                nextTimeline.append(
                    simulateButton, demoHint, feedback
                );

                timeline.replaceWith(nextTimeline);
                timeline = nextTimeline;

            } catch (error) {
                feedback.textContent = "Could not create SOS. Try again.";
                console.error(error);
            } finally {
                simulateButton.disabled = false;
            }
        });
    }

    content.append(mapPanel, timeline);
    page.append(heading, content);

    if (!Number.isFinite(child.lat) || !Number.isFinite(child.lng)) {
        mapBox.textContent = "No tracker position yet.";
        hint.textContent = "Location unavailable.";
        return;
    }

    try {
        const map = createMap(mapBox, {
            zones,
            markers: [child],
            center: child
        });

        if (!map) {
            hint.textContent = "Map unavailable.";
            return;
        }

        activeMap = map;

        // Focus on the child and relevant locations.
        const locationNames = (child.location ?? "").split("→")
            .map(name => name.trim());

        const relevantZones = zones.filter(zone =>
            locationNames.includes(zone.name) &&
            Number.isFinite(zone.lat) &&
            Number.isFinite(zone.lng)
        );

        const points = [child, ...relevantZones].map(point =>
            [point.lat, point.lng]
        );

        map.fitBounds(points, {
            paddingTopLeft: [30, 30],
            paddingBottomRight: [65, 35],
            maxZoom: 16,
            animate: false
        });

        // Prevent accidental map interaction while scrolling.
        map.scrollWheelZoom.disable();
        map.doubleClickZoom.disable();
        map.dragging.disable();
        map.touchZoom.disable();
        map.boxZoom.disable();

        let unlocked = false;

        moveButton.disabled = false;

        moveButton.addEventListener("click", () => {
            unlocked = !unlocked;

            if (unlocked) {
                map.dragging.enable();
                map.touchZoom.enable();

                moveButton.textContent = "Lock map";
                hint.textContent = "Simulated location · gestures enabled";
            } else {
                map.dragging.disable();
                map.touchZoom.disable();

                moveButton.textContent = "Move map";
                hint.textContent = "Simulated location · map locked";
            }

            mapBox.classList.toggle("map-locked", !unlocked);
        });

        const observer = new MutationObserver(() => {
            if (page.isConnected) return;

            observer.disconnect();
            map.remove();
        });

        observer.observe(main, { childList: true });

    } catch (error) {
        mapBox.textContent = "Map unavailable.";
        hint.textContent = "Location unavailable.";
        moveButton.disabled = true;
        console.error(error);
    }
}

function createTimeline(events) {
    const panel = element("section", "panel location-timeline");

    panel.append(element("h2", "", "Today's activity"));

    if (!events.length) {
        panel.append(element("p", "muted", "No events yet."));
        return panel;
    }

    for (const event of events) {
        const info = eventInfo(event);

        const row = element(
            "div",
            `location-event ${info.className}`
        );

        row.append(
            element("span", "location-event-dot"),
            element("strong", "location-event-time", event.time),
            element("span", "", info.text)
        );

        panel.append(row);
    }

    return panel;
}

function eventInfo(event) {
    if (event.type === "ALERT") {
        return {
            className: "location-event-alert",
            text: "SOS received"
        };
    }

    if (event.type === "ARRIVED" && event.late) {
        return {
            className: "status-late",
            text: `Arrived late at ${event.zone}`
        };
    }

    if (event.type === "ARRIVED") {
        return {
            className: "status-safe",
            text: `Arrived at ${event.zone}`
        };
    }

    return {
        className: "",
        text: event.type === "LEFT"
            ? `Left ${event.zone}`
            : event.type
    };
}
