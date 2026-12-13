import render from "../views/pages/profile.js";
import { getProfile, updateProfile } from "../services/profileService.js";
import router from "../router.js";

export function init() {
    render(getProfile(), {
        onSave: updateProfile,
        onBack: () => router.navigateTo("/")
    });
}
