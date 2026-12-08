import { clearMain, statusInfo } from "../components/helpers.js";
import { createMap } from "../components/map.js";

// Child details: /children/:id
//
// render(child, events, zones, handlers)
//   child    – { id, name, age, location, status, updatedAt, lat, lng }  (null = not found)
//   events   – [{ childId, time, type: "LEFT" | "ARRIVED" | "ALERT", zone }]  newest first
//   zones    – [{ id, name, lat, lng, radius }]
//   handlers – { onBack() }   (given by the controller)

export default function render(child, events = [], zones = [], handlers = {}) {
    const main = clearMain();

    // ---------- Back button ----------
    const back = document.createElement("button");
    back.type = "button";
    back.className = "btn link-button";
    back.textContent = "← Back to children";
    back.addEventListener("click", () => handlers.onBack?.());
    main.appendChild(back);

    // Wrong id in the URL
    if (!child) {
        const notFound = document.createElement("p");
        notFound.className = "muted";
        notFound.textContent = "M3GAN cannot find this child.";
        main.appendChild(notFound);
        return;
    }

    const status = statusInfo(child.status);

    // ---------- Header: avatar, name, badge ----------
    const header = document.createElement("div");
    header.className = `card-top ${status.className}`;

    const avatar = document.createElement("div");
    avatar.className = "avatar avatar-large";
    avatar.textContent = child.name.charAt(0).toUpperCase();

    const title = document.createElement("h1");
    title.textContent = child.name;

    const badge = document.createElement("span");
    badge.className = "status-badge";
    badge.textContent = status.label;

    header.appendChild(avatar);
    header.appendChild(title);
    header.appendChild(badge);

    // ---------- Two columns: map on the left, info on the right ----------
    const columns = document.createElement("div");
    columns.className = "two-col-map";

    const mapBox = document.createElement("div");
    mapBox.className = "map map-tall";

    const side = document.createElement("div");
    side.className = "column";
    side.appendChild(createLastLocation(child));
    side.appendChild(createTimeline(events));

    columns.appendChild(mapBox);
    columns.appendChild(side);

    main.appendChild(header);
    main.appendChild(columns);

    // The map is drawn last: Leaflet needs the box to be on the page
    // already, otherwise it doesn't know how big it is.
    const hasPosition = child.lat !== null && child.lng !== null;

    if (hasPosition) {
        createMap(mapBox, {
            zones,
            markers: [{ lat: child.lat, lng: child.lng, name: child.name, status: child.status }],
            center: { lat: child.lat, lng: child.lng },
        });
    } else {
        mapBox.textContent = "No tracker position yet.";
    }
}

// Panel with the last known location
function createLastLocation(child) {
    const panel = document.createElement("section");
    panel.className = "panel";

    const label = document.createElement("p");
    label.className = "label";
    label.textContent = "Last location";

    const value = document.createElement("p");
    value.className = "value";
    value.textContent = child.location ?? "Unknown";

    const age = document.createElement("p");
    age.className = "muted";
    age.textContent = `Age ${child.age} · updated ${child.updatedAt}`;

    panel.appendChild(label);
    panel.appendChild(value);
    panel.appendChild(age);

    return panel;
}

// Panel with today's events: left / arrived / alert
function createTimeline(events) {
    const panel = document.createElement("section");
    panel.className = "panel";

    const heading = document.createElement("h2");
    heading.textContent = "Today";
    panel.appendChild(heading);

    if (events.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "Nothing yet today.";
        panel.appendChild(empty);
        return panel;
    }

    events.forEach((event) => {
        const info = eventInfo(event);

        const row = document.createElement("div");
        row.className = `list-item ${info.className}`;

        const dot = document.createElement("span");
        dot.className = "status-dot";

        const time = document.createElement("span");
        time.className = "list-sub";
        time.textContent = event.time;

        const text = document.createElement("span");
        text.className = "list-title";
        text.textContent = info.text;

        row.appendChild(dot);
        row.appendChild(time);
        row.appendChild(text);

        panel.appendChild(row);
    });

    return panel;
}

// Text and colour for one event
//   LEFT                   → no colour   "Left Home"
//   ARRIVED, late: false   → green       "Arrived at School on time"
//   ARRIVED, late: true    → yellow      "Arrived late at School"
//   ALERT                  → red         "Alert button pressed"
function eventInfo(event) {
    if (event.type === "ALERT") {
        return { className: "status-alert", text: "Alert button pressed" };
    }
    if (event.type === "ARRIVED" && event.late) {
        return { className: "status-late", text: `Arrived late at ${event.zone}` };
    }
    if (event.type === "ARRIVED") {
        return { className: "status-safe", text: `Arrived at ${event.zone} on time` };
    }
    return { className: "", text: `Left ${event.zone}` };
}