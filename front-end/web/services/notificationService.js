import childrenService from "./childrenService.js";
import router from "../router.js";
import { showToast, showAlert } from "../views/components/toast.js";

const CHECK_INTERVAL_MS = 2000; // 2 seconds

// The last version of each child, to notice what changed
const lastSeen = new Map();
let started = false;
let run = 0;

function notify(child, previous) {
    const openChild = () => router.navigateTo(`/children/${child.id}`);

    if (child.status === "ALERT") {
        showAlert({
            childId: child.id,
            title: `${child.name} sent ${previous.status === "ALERT" ? "another" : "an"} SOS!`,
            message: `Last known location: ${child.location ?? "unknown"}`,
            onView: openChild
        });
    }

    if (child.status === "LATE") {
        showToast({
            title: `${child.name}'s journey is delayed`,
            message: "View location for details.",
            onClick: openChild
        });
    }
}

    async function check(currentRun){
        try {
            const children = await childrenService.getChildren();

            // Stopped while waiting for the answer
            if (currentRun !== run) return;

            for (const child of children) {
                const previous = lastSeen.get(child.id);
                const newSos = child.status === "ALERT" &&
                    child.lastSosAt !== previous?.lastSosAt;

                if (previous && (previous.status !== child.status || newSos)) {
                    notify(child, previous);
                }

                lastSeen.set(child.id, child);
            }
        } catch (error) {
            console.error("Error checking child statuses:", error);
        }finally {
        if (currentRun === run) {
            setTimeout(() => {
                if (currentRun === run) check(currentRun);
            }, CHECK_INTERVAL_MS);
        }
    }
}

function start() {
    if (!started) {
        started = true;
        check(run);
    }
}

// Also forgets the children and closes the alerts, so the next account does not see them
function stop() {
    run++;
    started = false;
    lastSeen.clear();
    document.getElementById("toast-container")?.remove();
    document.querySelectorAll(".sos-alert").forEach(alert => alert.remove());
}

export default { start, stop };
