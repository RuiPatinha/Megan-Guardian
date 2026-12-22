import { clearMain } from "../components/helpers.js";

export default function render(profile, handlers) {
    const main = clearMain();

    const page = document.createElement("div");
    page.className = "settings-page profile-page";

    page.innerHTML = `
        <div class="location-heading">
            <button type="button" class="location-back"
                    aria-label="Back to Dashboard">←</button>
            <div>
                <h1>Profile</h1>
                <p class="muted">Manage your personal information.</p>
            </div>
        </div>

        <section class="panel profile-panel">
            <div class="profile-identity">
                <div class="profile-avatar" aria-hidden="true"></div>
                <div>
                    <h2 class="profile-name"></h2>
                    <p class="muted">Family guardian</p>
                </div>
            </div>

            <form class="profile-form">
                <label class="profile-field">
                    Full name
                    <input name="name" type="text"
                           required minlength="2" maxlength="80"
                           autocomplete="name" readonly>
                </label>

                <label class="profile-field">
                    Email address
                    <input name="email" type="email"
                           required maxlength="254"
                           autocomplete="email" readonly>
                </label>

                <p class="profile-feedback" role="status" hidden></p>

                <div class="profile-actions">
                    <button type="button" class="btn profile-edit">
                        Edit profile
                    </button>

                    <button type="submit"
                            class="btn safe-zones-add profile-save" hidden>
                        Save changes
                    </button>

                    <button type="button" class="btn profile-cancel" hidden>
                        Cancel
                    </button>
                </div>
            </form>

            <p class="muted profile-note">
                ${profile.demo
                    ? "The demo account is shared, so its profile cannot be changed."
                    : "You log in with this email address."}
            </p>
        </section>
    `;

    const form = page.querySelector("form");
    const name = form.elements.name;
    const email = form.elements.email;
    const avatar = page.querySelector(".profile-avatar");
    const heading = page.querySelector(".profile-name");
    const feedback = page.querySelector(".profile-feedback");
    const edit = page.querySelector(".profile-edit");
    const cancel = page.querySelector(".profile-cancel");
    const save = page.querySelector(".profile-save");

    let currentProfile = { ...profile };
    let feedbackTimer;

    function showProfile() {
        name.value = currentProfile.name;
        email.value = currentProfile.email;
        heading.textContent = currentProfile.name;

        avatar.textContent = currentProfile.name
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("");
    }

    function setEditing(editing) {
        name.readOnly = !editing;
        email.readOnly = !editing;
        edit.hidden = editing || profile.demo;
        cancel.hidden = !editing;
        save.hidden = !editing;
    }

    function showFeedback(message, isError = false) {
        clearTimeout(feedbackTimer);

        feedback.textContent = message;
        feedback.hidden = !message;
        feedback.classList.toggle("is-error", isError);

        if (message && !isError) {
            feedbackTimer = setTimeout(() => {
                feedback.hidden = true;
            }, 4000);
        }
    }

    edit.addEventListener("click", () => {
        showFeedback("");
        setEditing(true);
        name.focus();
    });

    cancel.addEventListener("click", () => {
        showProfile();
        setEditing(false);
        showFeedback("");
        edit.focus();
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (name.readOnly) return;

        save.disabled = true;

        try {
            currentProfile = await handlers.onSave({
                name: name.value,
                email: email.value
            });

            showProfile();
            setEditing(false);
            showFeedback("Profile updated.");
            edit.focus();
        } catch (error) {
            showFeedback(error.message, true);
        } finally {
            save.disabled = false;
        }
    });

    page.querySelector(".location-back")
        .addEventListener("click", handlers.onBack);

    showProfile();
    setEditing(false);

    main.append(page);
}
