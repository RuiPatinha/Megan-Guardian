import { button, clearMain, statusInfo, formatUpdatedAt, element } from "../components/helpers.js";
import { createMap } from "../components/map.js";

const EVENTS_PER_CLICK = 10;
// The limit of the API when none is sent
const EVENTS_PER_PAGE = 50;

export default function render(child, events = [], zones = [], handlers = {}, initialJourneys = {}) {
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
            element("p", "muted", "Child not found.")
        );
        return;
    }

    const initialLocation =
        !Number.isFinite(child.lat) ||
        !Number.isFinite(child.lng);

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

    const locationDescription = element(
        "p", "location-description", child.location ?? "Unknown"
    );

    const updatedAt = element(
        "p", "muted", `Updated at ${formatUpdatedAt(child.updatedAt)}`
    );

    identity.append(name);

    if (!initialLocation) {
        identity.append(locationDescription, updatedAt);
    }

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

    const simulationControls = element("div", "location-simulation");

    const destinationLabel = element("label", "", "Destination");
    const destination = element("select", "simulation-destination");

    const placeholder = element("option", "", "Select destination");
    placeholder.value = "";
    destination.append(placeholder);

    for (const zone of zones) {
        const option = element("option", "", zone.name);
        option.value = zone.id;
        destination.append(option);
    }

    destinationLabel.append(destination);

    const startButton = element("button", "btn btn-primary", "Start simulation");
    startButton.type = "button";
    startButton.disabled = true;

    const stopButton = element("button", "btn", "Stop simulation");
    stopButton.type = "button";

    const simulationFeedback = element("p", "muted");
    simulationFeedback.setAttribute("role", "status");

    let simulationPending = false;
    let simulationFeedbackTimer;

    function updateSimulationControls() {
        destination.disabled = simulationPending;
        startButton.disabled = simulationPending || !destination.value;
        stopButton.disabled = simulationPending;
    }

    destination.addEventListener("change", updateSimulationControls);

    async function runSimulationAction(action, successMessage) {
        if (simulationPending) return;

        clearTimeout(simulationFeedbackTimer);
        simulationFeedback.textContent = "";
        simulationPending = true;
        updateSimulationControls();

        try {
            await action();
            if (!isActive()) return;

            simulationFeedback.textContent = successMessage;

            simulationFeedbackTimer = setTimeout(() => {
                simulationFeedback.textContent = "";
            }, 4000);
        } catch (error) {
            simulationFeedback.textContent = error.message;

            console.error(error);
        } finally {
            simulationPending = false;
            updateSimulationControls();
        }
    }

    startButton.addEventListener("click", () => {
        if (!destination.value) return;

        runSimulationAction(
            () => handlers.onStartSimulation(Number(destination.value)),
            "Simulation started."
        );
    });

    stopButton.addEventListener("click", () => {
        runSimulationAction(
            () => handlers.onStopSimulation(),
            "Simulation stopped."
        );
    });

    const simulationTitle = element("p");
    simulationTitle.append(element("strong", "", "Journey simulation"));

    simulationControls.append(
        simulationTitle,
        destinationLabel,
        startButton,
        stopButton,
        simulationFeedback
    );

    const journeys = createJourneyPanels();
    journeys.update(initialJourneys);
    if (initialLocation) {
        const goToChildren = element(
            "button", "btn btn-primary", "Go to Children"
        );

        goToChildren.type = "button";
        goToChildren.addEventListener(
            "click", () => handlers.onManageChildren?.()
        );

        mapPanel.replaceChildren(
            element("h2", "", "Location"),
            element(
                "p", "muted",
                "Set up location in Children to start tracking."
            ),
            goToChildren
        );
    } else {
        mapPanel.append(journeys.current, simulationControls);
    }

    let activeMap = null;
    const activityEvents = [...events];
    // Few events at first. The button shows more, and asks the server for the older ones.
    let eventsShown = EVENTS_PER_CLICK;
    let noOlderEvents = false;
    let timeline = buildTimeline();

    function buildTimeline() {
        const hasMore = activityEvents.length > eventsShown ||
            (!noOlderEvents && activityEvents.length >= EVENTS_PER_PAGE);

        return createTimeline(
            activityEvents.slice(0, eventsShown),
            hasMore ? showMoreEvents : null
        );
    }

    function replaceTimeline() {
        const next = buildTimeline();
        timeline.replaceWith(next);
        timeline = next;
        syncSOSLayout();
    }

    // The newest events come from every refresh, and the older ones already loaded stay
    function mergeEvents(received) {
        const byId = new Map([...activityEvents, ...received].map(event => [event.id, event]));
        const merged = [...byId.values()].sort((a, b) => b.id - a.id);
        activityEvents.splice(0, activityEvents.length, ...merged);
    }

    async function showMoreEvents(moreButton) {
        moreButton.disabled = true;

        try {
            if (activityEvents.length < eventsShown + EVENTS_PER_CLICK && !noOlderEvents) {
                const older = await handlers.onLoadOlder(activityEvents.at(-1).id);
                noOlderEvents = older.length < EVENTS_PER_PAGE;
                mergeEvents(older);
            }
            if (!page.isConnected) return;

            eventsShown += EVENTS_PER_CLICK;
            replaceTimeline();
            timeline.querySelector(".location-more")?.focus();
        } catch (error) {
            console.error(error);
            moreButton.disabled = false;
            moreButton.textContent = "Unable to load. Try again";
        }
    }
    let sosPending = false;
    let sosRevision = 0;
    let displayedChild = child;

    let sosPanel = null;

    if (typeof handlers.onSimulateSOS === "function") {
        const simulateButton = element(
            "button", "btn btn-danger"
        );

        simulateButton.type = "button";

        simulateButton.append(
            element("span", "sos-label-mobile", "Test SOS"),
            element("span", "sos-label-desktop", "Simulate SOS")
        );

        const feedback = element("p", "muted");
        let sosFeedbackTimer;
        feedback.setAttribute("role", "status");

        sosPanel = element("div", "location-sos");

        simulateButton.setAttribute(
            "aria-label",
            "Simulate SOS. No emergency services are contacted."
        );
        simulateButton.title = "No emergency services are contacted.";

        const stopButton = element("button", "btn btn-danger");

        stopButton.type = "button";

        stopButton.append(
            element("span", "sos-label-mobile", "Stop SOS"),
            element("span", "sos-label-desktop", "Stop SOS simulation")
        );

        stopButton.title = "Ends the SOS and sets the child back to safe.";

        sosPanel.append(stopButton, simulateButton, feedback);
        heading.append(sosPanel);

        stopButton.addEventListener("click", async () => {
            sosPending = true;
            sosRevision++;
            stopButton.disabled = true;
            clearTimeout(sosFeedbackTimer);
            feedback.textContent = "Stopping SOS...";

            try {
                const { updatedChild } = await handlers.onResolveSOS();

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

                feedback.textContent = "SOS stopped.";

                sosFeedbackTimer = setTimeout(() => {
                    feedback.textContent = "";
                }, 4000);

            } catch (error) {
                feedback.textContent = "Unable to stop the SOS. Try again.";
                console.error(error);
            } finally {
                sosPending = false;
                stopButton.disabled = false;
            }
        });

        simulateButton.addEventListener("click", async () => {
            sosPending = true;
            sosRevision++;
            simulateButton.disabled = true;
            clearTimeout(sosFeedbackTimer);
            feedback.textContent = "Creating test alert...";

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

                mergeEvents([event]);

                feedback.textContent = "Test alert recorded.";

                sosFeedbackTimer = setTimeout(() => {
                    feedback.textContent = "";
                }, 4000);

                replaceTimeline();

            } catch (error) {
                feedback.textContent = "Unable to create test alert. Try again.";
                console.error(error);
            } finally {
                sosPending = false;
                simulateButton.disabled = false;
            }
        });
    }

    const activityColumn = element("div", "location-side-column");
    const activityPanel = element("section", "panel location-timeline location-activity-panel");
    const switches = element("div", "location-history-switch");

    switches.setAttribute("role", "group");
    switches.setAttribute("aria-label", "History view");

    const activityButton = element("button", "btn", "Activity");
    const journeysButton = element("button", "btn", "Journeys");

    activityButton.type = journeysButton.type = "button";

    let showJourneys = false;

    function syncHistoryView() {
        timeline.hidden = showJourneys;
        journeys.history.hidden = !showJourneys;

        activityButton.setAttribute("aria-pressed", String(!showJourneys));
        journeysButton.setAttribute("aria-pressed", String(showJourneys));
    }

    activityButton.addEventListener("click", () => {
        showJourneys = false;
        syncHistoryView();
    });

    journeysButton.addEventListener("click", () => {
        showJourneys = true;
        syncHistoryView();
    });

    switches.append(activityButton, journeysButton);
    activityPanel.append(switches, timeline, journeys.history);
    activityColumn.append(activityPanel);

    content.append(mapPanel, activityColumn);

    const mobileLayout = window.matchMedia("(max-width: 760px)");

    function syncSOSLayout() {
        syncHistoryView();
        if (!sosPanel) return;

        const target = mobileLayout.matches
            ? heading
            : activityPanel;

        if (sosPanel.parentElement !== target) {
            target.append(sosPanel);
        }
    }

    syncSOSLayout();
    mobileLayout.addEventListener("change", syncSOSLayout);
    page.append(heading);

    page.append(content);

    const refreshNotice = element(
        "p",
        "overview-connection-warning",
        "Updates unavailable. Location and journey information may be out of date."
    );

    refreshNotice.setAttribute("role", "status");
    refreshNotice.hidden = true;
    content.before(refreshNotice);

    const pagePath = location.pathname;
    let refreshTimer;
    let refreshFailed = false;

    function isActive() {
        return page.isConnected && location.pathname === pagePath;
    }

    async function refreshLocation() {
        if (!isActive()) return;

        try {
            if (!sosPending) {
                const revision = sosRevision;
                const { updatedChild, updatedEvents, journeys: updatedJourneys } =
                    await handlers.onRefresh();

                if (!isActive()) return;

                if (!sosPending && revision === sosRevision && updatedChild) {
                    if (initialLocation &&
                        Number.isFinite(updatedChild.lat) &&
                        Number.isFinite(updatedChild.lng)) {
                        render(
                            updatedChild, updatedEvents,
                            zones, handlers, updatedJourneys
                        );
                        return;
                    }

                    const status = statusInfo(
                        updatedChild.status, updatedChild
                    );

                    heading.className =
                        "location-heading " + status.className;

                    statusBadge.textContent = status.label;

                    locationDescription.textContent =
                        updatedChild.location ?? "Unknown";

                    updatedAt.textContent =
                        "Updated at " + formatUpdatedAt(updatedChild.updatedAt);

                    activeMap?.updateChildPosition(updatedChild);

                    const moved =
                        displayedChild.lat !== updatedChild.lat ||
                        displayedChild.lng !== updatedChild.lng;

                    if (activeMap && moved &&
                        !activeMap.dragging.enabled() &&
                        Number.isFinite(updatedChild.lat) &&
                        Number.isFinite(updatedChild.lng)) {
                        activeMap.panTo([
                            updatedChild.lat, updatedChild.lng
                        ]);
                    }

                    displayedChild = updatedChild;
                    journeys.update(updatedJourneys);

                    refreshFailed = false;
                    refreshNotice.hidden = true;

                    const before = JSON.stringify(activityEvents);
                    mergeEvents(updatedEvents);

                    if (JSON.stringify(activityEvents) !== before) {
                        replaceTimeline();
                    }
                }
            }



        } catch (error) {
            if (!refreshFailed && isActive()) {
                console.error("Location refresh failed:", error);
            }
            refreshFailed = true;

            if (isActive()) {
                refreshNotice.hidden = false;
            }

        } finally {
            if (isActive()) {
                refreshTimer = setTimeout(refreshLocation, 2000);
            }
        }
    }

    if (typeof handlers.onRefresh === "function") {
        refreshTimer = setTimeout(refreshLocation, 2000);
    }

    const observer = new MutationObserver(() => {
        if (page.isConnected) return;

        observer.disconnect();
        mobileLayout.removeEventListener("change", syncSOSLayout);
        clearTimeout(refreshTimer);
        activeMap?.remove();
    });

    observer.observe(main, { childList: true });

    if (initialLocation) return;

    try {
        const map = createMap(mapBox, {
            zones,
            markers: [child],
            center: child
        });

        if (!map) {
            hint.textContent = "Map temporarily unavailable.";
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



    } catch (error) {
        mapBox.textContent = "Map temporarily unavailable.";
        hint.textContent = "Location unavailable.";
        moveButton.disabled = true;
        console.error(error);
    }
}

function createJourneyPanels() {
    const current = element("section", "location-journey");
    const history = element("section", "location-journey-history");
    let previousActive;
    let previousHistory;

    function update({ active, history: trips } = {}) {
        const activeKey = JSON.stringify(active) ?? "unavailable";
        const historyKey = JSON.stringify(trips) ?? "unavailable";

        if (activeKey !== previousActive) {
            previousActive = activeKey;
            current.hidden = active === null;
            current.replaceChildren(element("h2", "", "Current journey"));

            if (!active) {
                current.append(element("p", "muted", active === null
                    ? "No active journey." : "Journey information unavailable."));
            } else {
                current.append(
                    element("strong", "", active.from + " → " + active.to),
                    element("p", "muted", "Left " + (active.leftAt ?? "—") +
                        " · ETA " + (active.eta ?? "—"))
                );
                if (Number.isFinite(active.progress)) {
                    const progress = element("progress");
                    progress.max = 100;
                    progress.value = Math.max(0, Math.min(100, active.progress));
                    progress.setAttribute("aria-label", "Journey time progress");
                    current.append(progress);
                }
                if (Number.isFinite(active.minutesLeft)) {
                    current.append(element("p", "muted",
                        active.minutesLeft > 0
                            ? active.minutesLeft + " min remaining (estimated)"
                            : "Estimated arrival time reached"));
                }
            }
        }

        if (historyKey === previousHistory) return;
        previousHistory = historyKey;
        history.replaceChildren();

        if (!Array.isArray(trips) || !trips.length) {
            history.append(element("p", "muted", Array.isArray(trips)
                ? "No completed journeys." : "Journey history unavailable."));
            return;
        }

        const list = element("div", "location-journey-list");

        for (const trip of trips) {
            const label = trip.result
                ? trip.result.charAt(0).toUpperCase() + trip.result.slice(1)
                : "Not classified";

            const row = element("div", "location-journey-row");

            row.append(
                element("strong", "", trip.from + " → " + trip.to),
                element("span", "muted", trip.day + " · " + trip.minutes + " min"),
                element("span", "journey-result " +
                    (trip.result === "early" ? "is-early" :
                        trip.result === "late" ? "is-late" : ""), label)
            );

            list.append(row);
        }
        history.append(list);
    }

    return { current, history, update };
}

function createTimeline(events, onMore) {
    const panel = element("div", "location-timeline location-activity-events");

    if (!events.length) {
        panel.append(element("p", "muted", "No recent activity."));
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

    if (onMore) {
        const more = button("Show more", "btn location-more", () => onMore(more));
        panel.append(more);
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
