import { clearMain } from "../components/helpers.js";

export default function render(registering, handlers) {
    const main = clearMain();

    const page = document.createElement("div");
    page.className = "auth-page";

    page.innerHTML = `
        <section class="panel auth-panel">
            <div>
                <h1>${registering ? "Create your account" : "Welcome back"}</h1>
                <p class="muted">${registering
                    ? "Student project with simulated locations. Please use invented data, not the details of real children."
                    : "Log in to see where your family is."}</p>
            </div>

            <form class="profile-form">
                ${registering ? `
                    <label class="profile-field">
                        Full name
                        <input name="name" type="text" required
                               minlength="2" maxlength="80" autocomplete="name">
                    </label>` : ""}

                <label class="profile-field">
                    Email address
                    <input name="email" type="email" required
                           maxlength="254" autocomplete="email">
                </label>

                <label class="profile-field">
                    Password
                    <input name="password" type="password" required
                           ${registering ? 'minlength="8" maxlength="72" aria-describedby="password-hint"' : ""}
                           autocomplete="${registering ? "new-password" : "current-password"}">
                </label>
                ${registering ? '<p class="muted auth-hint" id="password-hint">At least 8 characters.</p>' : ""}

                <p class="profile-feedback is-error" role="alert"></p>

                <button type="submit" class="btn btn-primary">
                    ${registering ? "Create account" : "Log in"}
                </button>
            </form>

            <p class="auth-switch">
                ${registering ? "Already have an account?" : "New here?"}
                <a href="${registering ? "/login" : "/register"}">${registering ? "Log in" : "Create an account"}</a>
            </p>

            <div class="auth-demo">
                <button type="button" class="btn">Try the demo</button>
                <p class="muted">No account needed. The demo family is shared with other visitors.</p>
            </div>
        </section>
    `;

    const form = page.querySelector("form");
    const feedback = page.querySelector(".profile-feedback");
    const buttons = page.querySelectorAll("button");

    async function send(request) {
        feedback.textContent = "";
        buttons.forEach(button => { button.disabled = true; });

        try {
            await request();
        } catch (error) {
            feedback.textContent = error.message;
        } finally {
            buttons.forEach(button => { button.disabled = false; });
        }
    }

    form.addEventListener("submit", event => {
        event.preventDefault();
        send(() => handlers.onSubmit(Object.fromEntries(new FormData(form))));
    });

    page.querySelector(".auth-demo button")
        .addEventListener("click", () => send(handlers.onDemo));

    page.querySelector(".auth-switch a").addEventListener("click", event => {
        event.preventDefault();
        handlers.onSwitch();
    });

    main.append(page);
    form.querySelector("input").focus();
}
