export function clearMain() {
    const main = document.getElementById("main-content");
    main.innerHTML = "";
    return main;
}

// Convert the reported status into a visual state.
// A reported SOS takes priority over the location status.
export function statusInfo(status, child) {
    if (child?.sosReported === true) {
        return {
            className: "status-alert",
            label: "SOS reported"
        };
    }

    if (status === "ALERT") {
        return { className: "status-alert", label: "ALERT" };
    }

    if (child) {
        const hasPosition =
            Number.isFinite(child.lat) &&
            Number.isFinite(child.lng) &&
            Math.abs(child.lat) <= 90 &&
            Math.abs(child.lng) <= 180;

        if (!hasPosition) {
            return {
                className: "status-unknown",
                label: "No location"
            };
        }
    }

    if (status === "LATE") {
        return { className: "status-late", label: "Late" };
    }

    if (status === "SAFE") {
        return { className: "status-safe", label: "Safe" };
    }

    return { className: "status-unknown", label: "Unknown" };
}
