import render from "../views/pages/settings.js";
import themeService from "../services/themeService.js";

export function init() {
    render(themeService.getPreference(), {
        onThemeChange: themeService.setPreference
    });
}
