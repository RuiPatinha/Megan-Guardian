import { clearMain, statusInfo } from "../components/helpers.js";
import { createMap } from "../components/map.js";

function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

function mapButton(child, handlers) {
    const button = element("button", "btn btn-primary", "View on map");
    button.type = "button";
    button.addEventListener("click", () => handlers.onViewMap?.(child));
    return button;
}

function eventText(event) {
    if (event.type === "ARRIVED") {
        return `${event.late ? "Arrived late at" : "Arrived at"} ${event.zone}`;
    }

    if (event.type === "LEFT") return `Left ${event.zone}`;
    if (event.type === "ALERT") return "Alert received";

    return event.type;
}

function hasPosition(point) {
    return Number.isFinite(point?.lat) && Number.isFinite(point?.lng);
}

export default function render(children = [], handlers = {}, data = {}) {
    const main = clearMain();

    const page = element("div", "atlas-dashboard");
    main.append(page);

    page.append(element("h1", "atlas-title", "Family overview"));

    const child = data.priority;

    if (!child) {
        page.append(element(
            "p",
            "muted",
            "No children yet. Add one in Children."
        ));
        return;
    }

    const status = statusInfo(child.status);

    const hero = element("section", "atlas-hero");

    const details = element(
        "article",
        `panel atlas-details ${status.className}`
    );

    const name = element("div", "atlas-name");

    name.append(
        element("h2", "", child.name),
        element("span", "status-badge", status.label)
    );

    const stops = (child.location ?? "Unknown")
        .split("→")
        .map(stop => stop.trim());

    details.append(
        element("p", "eyebrow", "Priority overview"),
        name,
        element("p", "atlas-location", stops.join(" to ")),
        element("p", "muted", `Last update ${child.updatedAt ?? "—"}`)
    );

    if (stops.length === 2) {
        const route = element("div", "atlas-route");

        route.append(
            element("span", "", stops[0]),
            element("span", "", stops[1])
        );

        details.append(route);
    }

    if (data.events?.length) {
        details.append(element(
            "p",
            "atlas-event-summary",
            eventText(data.events[0])
        ));
    }

    details.append(mapButton(child, handlers));

    const mapPanel = element("section", "panel atlas-map-panel");
    const mapBox = element("div", "map atlas-map");

    mapPanel.append(
        element("h2", "", "Last known location"),
        mapBox,
        element("p", "muted", "Simulated location · not live GPS")
    );

    hero.append(details, mapPanel);
    page.append(hero);

    const lower = element("div", "atlas-lower");

    const family = element("section", "panel");
    family.append(element("h2", "", "Other family members"));

    const others = children.filter(item => item.id !== child.id);

    for (const other of others) {
        const info = statusInfo(other.status);

        const row = element(
            "div",
            `list-item atlas-member ${info.className}`
        );

        const identity = element("div", "list-main");

        identity.append(
            element("strong", "", other.name),
            element("span", "list-sub", other.location ?? "Unknown")
        );

        row.append(
            identity,
            element("span", "status-badge", info.label),
            mapButton(other, handlers)
        );

        family.append(row);
    }

    if (!others.length) {
        family.append(element("p", "muted", "No other children."));
    }

    const history = element("section", "panel");

    history.append(element(
        "h2",
        "",
        `Today's activity — ${child.name}`
    ));

    for (const event of data.events ?? []) {
        const row = element("div", "atlas-event");

        row.append(
            element("strong", "", event.time),
            element("span", "", eventText(event))
        );

        history.append(row);
    }

    if (!data.events?.length) {
        history.append(element(
            "p",
            "muted",
            data.events === null
                ? "Activity unavailable."
                : "No events yet."
        ));
    }

    lower.append(family, history);
    page.append(lower);

    if (!hasPosition(child)) {
        mapBox.textContent = "No tracker position yet.";
        return;
    }

    const places = (data.zones ?? []).filter(
        zone => stops.includes(zone.name) && hasPosition(zone)
    );

    try {
        const map = createMap(mapBox, {
            zones: places,
            markers: [child],
            center: child
        });

        if (!map) return;

        if (places.length) {
            map.fitBounds([
                [child.lat, child.lng],
                ...places.map(zone => [zone.lat, zone.lng])
            ], {
                padding: [30, 30],
                maxZoom: 16
            });
        }

        const observer = new MutationObserver(() => {
            if (page.isConnected) return;

            observer.disconnect();
            map.remove();
        });

        observer.observe(main, { childList: true });

    } catch (error) {
        mapBox.textContent = "Map unavailable.";
        console.error(error);
    }
}
