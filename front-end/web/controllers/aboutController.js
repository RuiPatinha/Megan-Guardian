import render from "../views/pages/about.js";
import router from "../router.js";

export function init() {
    render({
        onBack: () => router.navigateTo("/")
    });
}
