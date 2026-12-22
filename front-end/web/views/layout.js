import header from "./components/header.js";

export default function renderShell(root, handlers) {
    const pageHeader = header(handlers);

    const main = document.createElement("main");
    main.id = "main-content";

    root.appendChild(pageHeader);
    root.appendChild(main);
}

// The menu only makes sense after the login
export function showMenu(visible) {
    document.querySelector("#app > header").classList.toggle("logged-out", !visible);
}