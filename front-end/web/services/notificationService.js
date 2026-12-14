import childrenService from "./childrenService.js";
import router from "../router.js";
import { showToast, showAlert } from "../views/components/toast.js";

const CHECK_INTERVAL_MS = 2000; // 2 seconds   

const lastStatus = new Map();
let started = false;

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
            title: `${child.name} is late!`,
            message: `Last known location: ${child.location ?? "unknown"}`,
            onClick: openChild
        });
    }
}

    async function check(){
        try {
            const children = await childrenService.getChildren();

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
        setTimeout(check, CHECK_INTERVAL_MS);
    }
}

function start() {
    if (!started) {
        started = true;
        check();
    }
}

export default { start };
