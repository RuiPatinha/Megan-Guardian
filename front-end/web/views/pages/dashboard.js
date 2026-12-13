import { createChildAvatar } from "../components/childAvatar.js";
import { clearMain, statusInfo } from "../components/helpers.js";
import { createMap } from "../components/map.js";

function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

function hasPosition(point) {
    return Number.isFinite(point?.lat) &&
        Number.isFinite(point?.lng) &&
        Math.abs(point.lat) <= 90 &&
        Math.abs(point.lng) <= 180;
}

function eventText(event) {
    if (event.type === "ARRIVED") {
        return `${event.late ? "Arrived late at" : "Arrived at"} ${event.zone ?? "Unknown"}`;
    }

    if (event.type === "LEFT") {
        return `Left ${event.zone ?? "Unknown"}`;
    }

    if (event.type === "ALERT") {
        return "SOS received";
    }

    return event.type;
}

function needsAttention(event) {
    return event.read !== true && (
        event.type === "ALERT" ||
        (event.type === "ARRIVED" && event.late)
    );
}

function collectEvents(activity) {
    const items = [];
    const seen = new Set();

    for (const { child, events } of activity) {
        for (const event of events ?? []) {
            const key = JSON.stringify(
                event.id != null
                    ? [child.id, event.id]
                    : [child.id, event.type, event.time, event.zone]
            );

            if (seen.has(key)) continue;

            seen.add(key);
            items.push({ child, event });
        }
    }

    return items.sort((a, b) =>
        String(b.event.time ?? "").localeCompare(
            String(a.event.time ?? "")
        )
    );
}

export default function render(children = [], handlers = {}, data = {}) {
    const main = clearMain();
    const page = element("div", "family-dashboard");

    page.append(element("h1", "overview-title", "Family overview"));
    main.append(page);

    if (!children.length) {
        page.append(element(
            "section",
            "panel muted",
            "No children yet. Add one in Children."
        ));
        return;
    }

    const activity = data.familyActivity ?? [];
    const events = collectEvents(activity);
    const incomplete = activity.some(item => item.events === null);

    const getNotices = () => events.filter(item =>
        needsAttention(item.event)
    );

    const getHistory = () => events.filter(item =>
        !needsAttention(item.event)
    );

    let alertsPanel = createAlerts(
        getNotices(), incomplete, handlers, markAsRead
    );

    let historyPanel;

    async function markAsRead(event) {
        const updatedEvent = await handlers.onMarkAsRead(event.id);

        if (updatedEvent?.read !== true) {
            throw new Error("Event could not be marked as read");
        }

        Object.assign(event, updatedEvent);

        if (!page.isConnected) return;

        // Refresh activity without recreating the family map.
        const nextAlerts = createAlerts(
            getNotices(), incomplete, handlers, markAsRead
        );

        const nextHistory = createActivity(getHistory(), incomplete);

        alertsPanel.replaceWith(nextAlerts);
        historyPanel.replaceWith(nextHistory);

        alertsPanel = nextAlerts;
        historyPanel = nextHistory;
    }

    page.append(alertsPanel);

    const overview = element("div", "overview-columns");

    const family = element("section", "panel overview-family");
    const familyHeading = element("div", "overview-panel-heading");

    familyHeading.append(
        element("h2", "", "My family"),
        element("span", "muted", String(children.length))
    );

    family.append(familyHeading);

    for (const child of children) {
        family.append(createFamilyMember(child, handlers));
    }

    const mapPanel = element("section", "panel overview-map-panel");
    const mapBox = element("div", "map overview-map");

    mapPanel.append(
        element("h2", "", "Family location"),
        mapBox,
        element("p", "muted overview-map-note",
            "Simulated locations · not live GPS")
    );

    overview.append(family, mapPanel);
    page.append(overview);

    historyPanel = createActivity(getHistory(), incomplete);
    page.append(historyPanel);

    setupFamilyMap(main, page, mapBox, children, data.zones ?? []);
}

function createFamilyMember(child, handlers) {
    const status = statusInfo(child.status, child);

    const row = element(
        "button",
        `overview-member ${status.className}`
    );

    row.type = "button";
    row.addEventListener("click", () => handlers.onViewMap?.(child));


const avatar = createChildAvatar(child, "overview-avatar");

    const identity = element("span", "overview-identity");

    identity.append(
        element("strong", "", child.name),
        element(
            "span",
            "overview-place",
            hasPosition(child)
                ? child.location ?? "Unknown"
                : "No position yet"
        )
    );

    const arrow = element("span", "overview-arrow", "›");
    arrow.setAttribute("aria-hidden", "true");

    row.append(
        avatar,
        identity,
        element("span", "status-badge", status.label),
        arrow
    );

    return row;
}

function createAlerts(items, incomplete, handlers, onMarkAsRead) {
    const panel = element("section", "panel overview-alerts");
    const heading = element("div", "overview-panel-heading");

    heading.append(
        element("h2", "", "Needs attention"),
        element("span", "atlas-attention-count", String(items.length))
    );

    panel.append(heading);

    items.sort((a, b) =>
        Number(b.event.type === "ALERT") -
        Number(a.event.type === "ALERT")
    );

    for (const { child, event } of items) {
        const critical = event.type === "ALERT";

        const row = element(
            "div",
            `atlas-notice ${critical ? "notice-critical" : "notice-warning"}`
        );

        const avatar = createChildAvatar(child, "overview-avatar");

        const content = element("div", "overview-notice-text");

        content.append(
            element("span", "atlas-notice-level",
                critical ? "SOS alert" : "Warning"),
            element("strong", "",
                `${child.name} · ${eventText(event)}`)
        );

        const actions = element("div", "overview-notice-actions");

        const locationButton = element("button", "btn", "View location");
        locationButton.type = "button";
        locationButton.addEventListener("click", () => {
            handlers.onViewMap?.(child);
        });

        actions.append(locationButton);

        if (event.id != null && typeof handlers.onMarkAsRead === "function") {
            const readButton = element(
                "button", "btn overview-mark-read", "Mark as read"
            );

            readButton.type = "button";

            const errorMessage = element("span", "overview-notice-error");
            errorMessage.setAttribute("role", "alert");
            content.append(errorMessage);

            readButton.addEventListener("click", async () => {
                const buttons = panel.querySelectorAll(".overview-mark-read");

                buttons.forEach(button => button.disabled = true);
                errorMessage.textContent = "";

                try {
                    await onMarkAsRead(event);
                } catch (error) {
                    errorMessage.textContent = "Could not update alert. Try again.";
                    console.error(error);
                } finally {
                    buttons.forEach(button => button.disabled = false);
                }
            });

            actions.append(readButton);
        }

        row.append(
            avatar,
            content,
            element("span", "overview-time", event.time ?? ""),
            actions
        );

        panel.append(row);
    }

    if (!items.length && !incomplete) {
        panel.append(element(
            "p",
            "muted",
            "No new alerts or warnings."
        ));
    }

    if (incomplete) {
        panel.append(element(
            "p",
            "muted",
            "Some activity is unavailable."
        ));
    }

    return panel;
}

function createActivity(items, incomplete) {
    const panel = element("section", "panel overview-activity");

    panel.append(element("h2", "", "Recent activity"));

    for (const { child, event } of items) {
        const row = element("div", "overview-event");

        row.append(
            element("span", "overview-time", event.time ?? ""),
            element("strong", "overview-event-name", child.name),
            element("span", "overview-event-text", eventText(event))
        );

        panel.append(row);
    }

    if (!items.length) {
        panel.append(element(
            "p",
            "muted",
            incomplete ? "Activity unavailable." : "No other events yet."
        ));
    }

    return panel;
}

function setupFamilyMap(main, page, container, children, zones) {
    const mobile = window.matchMedia("(max-width: 760px)");
    let map = null;

    function syncMap() {
        // The dashboard map is only needed on larger screens.
        if (mobile.matches) {
            if (map) {
                map.remove();
                map = null;
            }

            container.replaceChildren();
            return;
        }

        if (map) return;

        const markers = children.filter(hasPosition);

        if (!markers.length) {
            container.textContent = "No tracker positions yet.";
            return;
        }

        const places = zones.filter(zone =>
            hasPosition(zone) &&
            markers.some(child =>
                zone.childIds?.includes(child.id) &&
                (child.location ?? "")
                    .split("→")
                    .map(name => name.trim())
                    .includes(zone.name)
            )
        );

        try {
            map = createMap(container, {
                zones: places,
                markers,
                center: markers[0]
            });

            if (!map) return;

            map.fitBounds(
                [...markers, ...places].map(point =>
                    [point.lat, point.lng]
                ),
                {
                    padding: [40, 35],
                    maxZoom: 16,
                    animate: false
                }
            );

            map.scrollWheelZoom.disable();

        } catch (error) {
            if (map) {
                map.remove();
                map = null;
            }

            container.textContent = "Map unavailable.";
            console.error(error);
        }
    }

    mobile.addEventListener("change", syncMap);

    const observer = new MutationObserver(() => {
        if (page.isConnected) return;

        observer.disconnect();
        mobile.removeEventListener("change", syncMap);

        if (map) map.remove();
    });

    observer.observe(main, { childList: true });

    syncMap();
}
