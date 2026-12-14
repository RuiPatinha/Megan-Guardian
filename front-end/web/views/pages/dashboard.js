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
        Number(b.event.id) - Number(a.event.id)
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
            "No children added yet. Visit Children to get started."
        ));
        return;
    }

    const activity = data.familyActivity ?? [];
    let events = collectEvents(activity);
    let incomplete = activity.some(item => item.events === null);
    let markingRead = false;
    let revision = 0;

    const getNotices = () => [
        ...events.filter(item => needsAttention(item.event)),
        ...children.filter(child => child.status === "LATE")
            .map(child => ({ child, event: null }))
    ];

    const getHistory = () => events.slice(0, 5);

    let alertsPanel = createAlerts(
        getNotices(), incomplete, handlers, markAsRead
    );

    let historyPanel;

    async function markAsRead(event) {
        if (markingRead) return;
        markingRead = true;
        revision++;
        try {
            await applyMarkAsRead(event);
        } finally {
            markingRead = false;
        }
    }

    async function applyMarkAsRead(event) {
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

        try {
            const updatedChild =
                await handlers.onRefreshChild(event.childId);

            if (!page.isConnected || !updatedChild) return;

            const child = children.find(
                item => item.id === updatedChild.id
            );

            if (!child) return;

            Object.assign(child, updatedChild);

            const previousRow = familyRows.get(child.id);
            const nextRow = createFamilyMember(child, handlers);

            previousRow.replaceWith(nextRow);
            familyRows.set(child.id, nextRow);

            refreshMapChild(child);

            const refreshedAlerts = createAlerts(
                getNotices(), incomplete, handlers, markAsRead
            );

            alertsPanel.replaceWith(refreshedAlerts);
            alertsPanel = refreshedAlerts;

        } catch (error) {
            console.error("Child status refresh failed:", error);
        }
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

    const familyRows = new Map();

    for (const child of children) {
        const row = createFamilyMember(child, handlers);
        familyRows.set(child.id, row);
        family.append(row);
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

    const {
        updateChild: refreshMapChild,
        refit: refitFamilyMap
    } = setupFamilyMap(
        main, page, mapBox, children, data.zones ?? []
    );

    let refreshTimer;
    const refreshNotice = element("p", "overview-connection-warning",
        "Updates unavailable. Locations and alerts may be out of date.");
    refreshNotice.setAttribute("role", "status");
    refreshNotice.hidden = true;
    page.insertBefore(refreshNotice, alertsPanel);

    const isActive = () => page.isConnected && location.pathname === "/";

    const signature = items => JSON.stringify(items.map(({ child, event }) =>
        [child.id, child.name, child.avatarId, event]
    ));

    const rowSignature = child => JSON.stringify([
        child.name, child.avatarId, child.status,
        child.location, hasPosition(child)
    ]);

    const mapSignature = child => JSON.stringify([
        child.id, child.name, hasPosition(child)
    ]);

    async function refreshDashboard() {
        if (!isActive()) return;
        const startedRevision = revision;

        try {
            if (markingRead) return;

            const snapshot = await handlers.onRefresh();

            if (!isActive() || markingRead || revision !== startedRevision) return;

            const nextChildren = snapshot.map(item => item.child);

            // Rebuild only when the marker roster changes.
            if (children.map(mapSignature).join() !== nextChildren.map(mapSignature).join()) {
                render(nextChildren, handlers, {
                    ...data, familyActivity: snapshot
                });
                return;
            }

            const oldNotices = signature(getNotices());
            const oldHistory = signature(getHistory());
            const oldIncomplete = incomplete;
            const oldEvents = events;

            const nextActivity = snapshot.map(item => {
                const child = children.find(child => child.id === item.child.id);
                const before = rowSignature(child);

                Object.assign(child, item.child);

                if (before !== rowSignature(child)) {
                    const row = createFamilyMember(child, handlers);
                    familyRows.get(child.id).replaceWith(row);
                    familyRows.set(child.id, row);
                }

                refreshMapChild(child);

                return {
                    child,
                    events: item.events ?? oldEvents.filter(
                        entry => entry.child.id === child.id
                    ).map(entry => entry.event)
                };
            });

            events = collectEvents(nextActivity);
            incomplete = snapshot.some(item => item.events === null);
            if (!refreshNotice.hidden) {
                refitFamilyMap();
            }

            refreshNotice.hidden = true;

            if (oldNotices !== signature(getNotices()) || oldIncomplete !== incomplete) {
                const next = createAlerts(
                    getNotices(), incomplete, handlers, markAsRead
                );
                alertsPanel.replaceWith(next);
                alertsPanel = next;
            }

            if (oldHistory !== signature(getHistory()) || oldIncomplete !== incomplete) {
                const next = createActivity(getHistory(), incomplete);
                historyPanel.replaceWith(next);
                historyPanel = next;
            }

        } catch (error) {
            if (isActive() && !markingRead && revision === startedRevision) {
                if (refreshNotice.hidden) {
                    console.error("Dashboard refresh failed:", error);
                }
                refreshNotice.hidden = false;
            }

        } finally {
            if (isActive()) {
                refreshTimer = setTimeout(refreshDashboard, 2000);
            }
        }
    }

    if (typeof handlers.onRefresh === "function") {
        refreshTimer = setTimeout(refreshDashboard, 2000);
    }

    const observer = new MutationObserver(() => {
        if (page.isConnected) return;

        observer.disconnect();
        clearTimeout(refreshTimer);
    });

    observer.observe(main, { childList: true });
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
        Number(b.event?.type === "ALERT") -
        Number(a.event?.type === "ALERT")
    );

    for (const { child, event } of items) {
        const critical = event?.type === "ALERT";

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
                `${child.name} · ${event ? eventText(event) : "Journey delayed"}`)
        );

        const actions = element("div", "overview-notice-actions");

        const locationButton = element("button", "btn", "View location");
        locationButton.type = "button";
        locationButton.addEventListener("click", () => {
            handlers.onViewMap?.(child);
        });

        actions.append(locationButton);

        if (event?.id != null && typeof handlers.onMarkAsRead === "function") {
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
                    errorMessage.textContent = "Unable to mark the notification as read. Please try again.";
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
            element("span", "overview-time", event?.time ?? ""),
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
            "Some activity data is unavailable."
        ));
    }

    return panel;
}

function createActivity(items, incomplete) {
    const panel = element("section", "panel overview-activity");

    panel.append(element("h2", "", "Recent activity"));

    for (const { child, event } of items) {
        const eventClass = event.type === "ALERT"
            ? "location-event-alert"
            : event.type === "ARRIVED"
                ? event.late ? "status-late" : "status-safe"
                : "";

        const row = element(
            "div", `overview-event location-event ${eventClass}`
        );

        row.append(
            element("span", "location-event-dot"),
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
            incomplete ? "Activity unavailable." : "No recent activity."
        ));
    }

    return panel;
}

function setupFamilyMap(main, page, container, children, zones) {
    const mobile = window.matchMedia("(max-width: 760px)");
    let map = null;

    function fitPoints(points) {
        if (!map || !points.length) return;

        map.fitBounds(
            points.map(point => [point.lat, point.lng]),
            {
                padding: [40, 35],
                maxZoom: 16,
                animate: false
            }
        );
    }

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
            container.textContent = "No location data available.";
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

            fitPoints([...markers, ...places]);

            map.scrollWheelZoom.disable();

        } catch (error) {
            if (map) {
                map.remove();
                map = null;
            }

            container.textContent = "Map temporarily unavailable.";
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

    return {
        updateChild: child => map?.updateChildPosition(child),
        refit: () => fitPoints(children.filter(hasPosition))
    };
}
