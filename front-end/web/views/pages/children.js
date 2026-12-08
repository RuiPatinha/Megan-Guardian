import { clearMain, statusInfo } from "../components/helpers.js";

export default function render(children = [], handlers = {}) {
    const main = clearMain();

    const title = document.createElement("h1");
    title.textContent = "Children";

    const columns = document.createElement("div");
    columns.className = "two-col";

    columns.appendChild(createChildList(children, handlers));
    columns.appendChild(createAddChildForm(handlers));

    main.appendChild(title);
    main.appendChild(columns);
}

function createChildList(children, handlers) {
    const panel = document.createElement("section");
    panel.className = "panel";

    const heading = document.createElement("h2");
    heading.textContent = "My children";
    panel.appendChild(heading);

    if (children.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "No children yet. Add one with the form.";
        panel.appendChild(empty);
    }

    children.forEach((child) => {
        const status = statusInfo(child.status);

        const row = document.createElement("div");
        row.className = `list-item ${status.className}`;

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.textContent = child.name.charAt(0).toUpperCase();

        // Clicking the name opens the child's page
        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "list-main link-button";
        openButton.addEventListener("click", () => handlers.onOpen?.(child));

        const name = document.createElement("span");
        name.className = "list-title";
        name.textContent = child.name;

        const details = document.createElement("span");
        details.className = "list-sub";
        details.textContent = `Age ${child.age} · ${child.location ?? "Unknown"}`;

        openButton.appendChild(name);
        openButton.appendChild(details);

        const badge = document.createElement("span");
        badge.className = "status-badge";
        badge.textContent = status.label;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn btn-danger";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", () => handlers.onRemove?.(child));

        row.appendChild(avatar);
        row.appendChild(openButton);
        row.appendChild(badge);
        row.appendChild(removeButton);

        panel.appendChild(row);
    });

    return panel;
}

function createAddChildForm(handlers) {
    const form = document.createElement("form");
    form.className = "panel form dashed";

    const heading = document.createElement("h2");
    heading.textContent = "Add a child";

    const hint = document.createElement("p");
    hint.className = "muted";
    hint.textContent = "Just a name and age. The tracker is linked to this child.";

    const row = document.createElement("div");
    row.className = "form-row";

    // Name field
    const nameLabel = document.createElement("label");
    nameLabel.className = "field";
    nameLabel.htmlFor = "child-name";
    nameLabel.textContent = "Name";

    const nameInput = document.createElement("input");
    nameInput.className = "input";
    nameInput.id = "child-name";
    nameInput.type = "text";
    nameInput.placeholder = "e.g. Banana";
    nameInput.required = true;

    nameLabel.appendChild(nameInput);

    // Age field
    const ageLabel = document.createElement("label");
    ageLabel.className = "field";
    ageLabel.htmlFor = "child-age";
    ageLabel.textContent = "Age";

    const ageInput = document.createElement("input");
    ageInput.className = "input";
    ageInput.id = "child-age";
    ageInput.type = "number";
    ageInput.min = "1";
    ageInput.max = "20";
    ageInput.placeholder = "e.g. 10";
    ageInput.required = true;

    ageLabel.appendChild(ageInput);

    row.appendChild(nameLabel);
    row.appendChild(ageLabel);

    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "btn btn-primary";
    submit.textContent = "+ Add child";

    form.appendChild(heading);
    form.appendChild(hint);
    form.appendChild(row);
    form.appendChild(submit);

    form.addEventListener("submit", (event) => {
        event.preventDefault(); // stop the browser from reloading the page
        handlers.onAdd?.({
            name: nameInput.value.trim(),
            age: Number(ageInput.value),
        });
        form.reset();
    });

    return form;
}

