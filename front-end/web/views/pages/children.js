import { clearMain, statusInfo } from "../components/helpers.js";

function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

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
    toolbar.append(heading, controls);

    if (children.length === 0) {
        grid.append(
            element("section", "panel family-empty", "No children registered yet.")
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

    children.forEach(child => {
        grid.append(createChildCard(child, handlers));
    });

    page.append(toolbar, createAddChildForm(handlers), grid);
    main.append(page);
}

function createChildCard(child, handlers) {
    const status = statusInfo(child.status, child);

    const card = element(
        "article",
        `panel family-child-card ${status.className}`
    );

    const open = element("button", "family-child-open");
    open.type = "button";

    const avatar = element(
        "span",
        "avatar family-child-avatar",
        child.name.charAt(0).toUpperCase()
    );

    avatar.setAttribute("aria-hidden", "true");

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
                : "No position yet"
        )
    );


    let updated = child.updatedAt ?? "—";

    if (typeof updated === "string" && updated.includes("T")) {
        const date = new Date(updated);

        if (!Number.isNaN(date.getTime())) {
            updated = date.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false
            });
        }
    }

    identity.append(element(
        "span",
        "family-child-updated",
        hasPosition ? updated : "—"
    ));

    const badge = element("span", "status-badge", status.label);


    open.append(
        avatar,
        identity,
        badge,
        element("span", "family-child-details", "View details")
    );

    open.addEventListener("click", () => handlers.onOpen?.(child));

    const remove = iconButton(
        "trash",
        `Remove ${child.name}`,
        "family-remove"
    );

    const errorMessage = element("p", "family-form-error");
    errorMessage.setAttribute("role", "alert");

    remove.addEventListener("click", async () => {
        remove.disabled = true;
        errorMessage.textContent = "";

        try {
            await handlers.onRemove?.(child);
        } catch (error) {
            errorMessage.textContent = "Could not remove this child.";
            console.error(error);
        } finally {
            remove.disabled = false;
        }
    });

    card.append(open, remove, errorMessage);

    return card;
}

function createAddChildForm(handlers) {
    const details = element("details", "family-add-child");

    const summary = element(
        "summary",
        "family-add-summary",
        "+ Add child"
    );

    const form = element("form", "panel family-add-form");

    form.innerHTML = `
        <div class="form-row">
            <label class="field" for="child-name">
                Name
                <input class="input"
                       id="child-name"
                       type="text"
                       minlength="2"
                       maxlength="64"
                       placeholder="e.g. Alex"
                       required>
            </label>

            <label class="field" for="child-age">
                Age
                <input class="input"
                       id="child-age"
                       type="number"
                       min="0"
                       max="17"
                       step="1"
                       placeholder="e.g. 10"
                       required>
            </label>
        </div>

        <button type="submit" class="btn btn-primary">
            Add child
        </button>

        <p class="family-form-error" role="alert"></p>
    `;

    const nameInput = form.querySelector("#child-name");
    const ageInput = form.querySelector("#child-age");
    const submit = form.querySelector('button[type="submit"]');
    const errorMessage = form.querySelector(".family-form-error");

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
                "Age must be between 0 and 17.";
            return;
        }

        submit.disabled = true;

        try {
            await handlers.onAdd?.({ name, age });
            form.reset();
            details.open = false;
        } catch (error) {
            errorMessage.textContent = "Could not add this child.";
            console.error(error);
        } finally {
            submit.disabled = false;
        }
    });

    details.append(summary, form);
    return details;
}
