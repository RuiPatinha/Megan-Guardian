import render from "../views/pages/settings.js";
import themeService from "../services/themeService.js";
import router from "../router.js";

export function init() {
    render(themeService.getPreference(), {
        onThemeChange: themeService.setPreference,
        onBack: () => router.navigateTo("/")
    });
}
