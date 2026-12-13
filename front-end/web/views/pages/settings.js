import { clearMain } from "../components/helpers.js";

export default function render(preference, handlers) {
    const main = clearMain();

    const page = document.createElement("div");
    page.className = "settings-page";

    page.innerHTML = `
        <div class="location-heading">
            <button type="button" class="location-back"
                    aria-label="Back to Dashboard">←</button>
            <div>
                <h1>Settings</h1>
                <p class="muted">Make M3GAN work for you.</p>
            </div>
        </div>

        <section class="panel settings-panel">
            <h2>Appearance</h2>

            <p class="muted">
                Choose your preferred display mode.
            </p>

            <fieldset class="theme-options">
                <legend class="label">Display mode</legend>

                <label class="theme-option">
                    <span class="theme-icon" aria-hidden="true">☀</span>
                    <span class="theme-option-text">
                        <strong>Light</strong>
                        <small>Bright and clear.</small>
                    </span>
                    <input type="radio" name="theme" value="light">
                </label>

                <label class="theme-option">
                    <span class="theme-icon" aria-hidden="true">☾</span>
                    <span class="theme-option-text">
                        <strong>Dark</strong>
                        <small>Comfortable at night.</small>
                    </span>
                    <input type="radio" name="theme" value="dark">
                </label>

                <label class="theme-option">
                    <span class="theme-icon" aria-hidden="true">◐</span>
                    <span class="theme-option-text">
                        <strong>Automatic</strong>
                        <small>Adapts to your local time.</small>
                    </span>
                    <input type="radio" name="theme" value="auto">
                </label>
            </fieldset>

            <p class="muted settings-note">
                Your preference is saved on this device.
            </p>
        </section>

    `;

    const options = page.querySelectorAll('input[name="theme"]');

    options.forEach(option => {
        option.checked = option.value === preference;

        option.addEventListener("change", () => {
            if (option.checked) {
                handlers.onThemeChange(option.value);
            }
        });
    });

    page.querySelector(".location-back")
        .addEventListener("click", handlers.onBack);

    main.append(page);
}
