export function clearMain() {
    const main = document.getElementById("main-content");
    main.innerHTML = "";
    return main;
}

// Turns a child's status from the API into the CSS class and the badge text.
// The classes come from styles.css (status-safe, status-late, status-alert).
export function statusInfo(status) {
    if (status === "ALERT") return { className: "status-alert", label: "ALERT" };
    if (status === "LATE") return { className: "status-late", label: "Late" };
    return { className: "status-safe", label: "Safe" };
}