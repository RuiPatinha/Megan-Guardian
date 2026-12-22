import childrenService from "./childrenService.js";
import router from "../router.js";
import { showToast, showAlert } from "../views/components/toast.js";

const CHECK_INTERVAL_MS = 2000; // 2 seconds

const lastStatus = new Map();
let started = false;
let run = 0;

function notify(child) {
    const openChild = () => router.navigateTo(`/children/${child.id}`);

    if (child.status === "ALERT") {
        showAlert({
            title: `${child.name} sent an SOS!`,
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
                const previousStatus = lastStatus.get(child.id);

                if (previousStatus !== undefined && previousStatus !== child.status) {
                    notify(child);
                }

                lastStatus.set(child.id, child.status);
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

// Also forgets the statuses and closes the alerts, so the next account does not see them
function stop() {
    run++;
    started = false;
    lastStatus.clear();
    document.getElementById("toast-container")?.remove();
    document.querySelectorAll(".sos-alert").forEach(alert => alert.remove());
}

export default { start, stop };
