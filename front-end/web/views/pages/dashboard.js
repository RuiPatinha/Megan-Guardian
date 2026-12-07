import { clearMain, statusInfo } from "../components/helpers.js";

// Dashboard: one small square per child.
//
// render(children, handlers)
//   children – [{ id, name, location, status, updatedAt }]
//   handlers – { onViewMap(child), onTrips(child) }   (given by the controller)

export default function render(children = [], handlers = {}) {
    const main = clearMain();

    // ---------- Date + greeting ----------
    const header = document.createElement("div");
    header.className = "page-header";

    const date = document.createElement("p");
    date.className = "eyebrow";
    date.textContent = new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });

    const title = document.createElement("h1");
    title.textContent = "Good afternoon";

    header.appendChild(date);
    header.appendChild(title);

    // ---------- M3GAN message (changes if a child is LATE or in ALERT) ----------
    const alertChild = children.find((c) => c.status === "ALERT");
    const lateChild = children.find((c) => c.status === "LATE");

    let text = "All primary users accounted for. I am watching.";
    if (lateChild) text = `${lateChild.name} is late. Monitoring.`;
    if (alertChild) text = `Alert received from ${alertChild.name}. Locating now.`;

    const message = document.createElement("div");
    message.className = "m3gan-message";

    const prefix = document.createElement("span");
    prefix.className = "m3gan-prefix";
    prefix.textContent = "M3GAN > ";

    message.appendChild(prefix);
    message.append(text); // append() with text adds it as plain text

    // ---------- Grid of child squares ----------
    const grid = document.createElement("div");
    grid.className = "card-grid";

    if (children.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "No children yet. Add one in the Children tab.";
        grid.appendChild(empty);
    }

    children.forEach((child) => {
        grid.appendChild(createChildCard(child, handlers));
    });

    main.appendChild(header);
    main.appendChild(message);
    main.appendChild(grid);
}

// One child square. Its colours come from the status class.
function createChildCard(child, handlers) {
    const status = statusInfo(child.status);

    const card = document.createElement("article");
    card.className = `card child-card ${status.className}`;

    // Top row: avatar, name, badge
    const top = document.createElement("div");
    top.className = "card-top";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = child.name.charAt(0).toUpperCase();

    const name = document.createElement("h3");
    name.className = "child-name";
    name.textContent = child.name;

    const badge = document.createElement("span");
    badge.className = "status-badge";
    badge.textContent = status.label;

    top.appendChild(avatar);
    top.appendChild(name);
    top.appendChild(badge);

    // Current location
    const locationLabel = document.createElement("p");
    locationLabel.className = "label";
    locationLabel.textContent = "Current location";

    const location = document.createElement("p");
    location.className = "value";

    const dot = document.createElement("span");
    dot.className = "status-dot";

    location.appendChild(dot);
    location.append(child.location ?? "Unknown");

    // Last update
    const updateLabel = document.createElement("p");
    updateLabel.className = "label";
    updateLabel.textContent = "Last update";

    const update = document.createElement("p");
    update.className = "value-small";
    update.textContent = child.updatedAt ?? "—";

    // Buttons
    const actions = document.createElement("div");
    actions.className = "card-actions";

    const mapButton = document.createElement("button");
    mapButton.type = "button";
    mapButton.className = "btn btn-primary";
    mapButton.textContent = "View on map";
    mapButton.addEventListener("click", () => handlers.onViewMap?.(child));

    const tripsButton = document.createElement("button");
    tripsButton.type = "button";
    tripsButton.className = "btn";
    tripsButton.textContent = "Trips";
    tripsButton.addEventListener("click", () => handlers.onTrips?.(child));

    actions.appendChild(mapButton);
    actions.appendChild(tripsButton);

    card.appendChild(top);
    card.appendChild(locationLabel);
    card.appendChild(location);
    card.appendChild(updateLabel);
    card.appendChild(update);
    card.appendChild(actions);

    return card;
}