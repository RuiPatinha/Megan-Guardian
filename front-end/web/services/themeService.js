const STORAGE_KEY = "m3gan-theme";
const validModes = ["light", "dark", "auto"];

let preference = "auto";

function getPreference() {
    return preference;
}

function applyTheme() {
    const hour = new Date().getHours();

    const theme = preference === "auto"
        ? (hour >= 7 && hour < 19 ? "light" : "dark")
        : preference;

    document.documentElement.dataset.theme = theme;
}

function setPreference(mode) {
    if (!validModes.includes(mode)) return;

    preference = mode;

    try {
        localStorage.setItem(STORAGE_KEY, mode);
    } catch (error) {
        console.warn("Theme preference could not be saved.", error);
    }

    applyTheme();
}

function init() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (validModes.includes(saved)) {
            preference = saved;
        }
    } catch (error) {
        console.warn("Theme preference could not be loaded.", error);
    }

    applyTheme();

    setInterval(() => {
        if (preference === "auto") {
            applyTheme();
        }
    }, 60000);
}

export default {
    init,
    getPreference,
    setPreference
};
