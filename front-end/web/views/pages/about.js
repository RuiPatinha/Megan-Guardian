import { clearMain } from "../components/helpers.js";

const team = [
    {
        "name": "Lucas Souza",
        "github": "Lucas-Souza12",
        "image": "lucas-souza.webp"
    },
    {
        "name": "Rui Lima",
        "github": "rmcustodiolima",
        "image": "rui-lima.webp"
    },
    {
        "name": "Pedro Fonseca",
        "github": "Fonsecaa99",
        "image": "pedro-fonseca.webp"
    },
    {
        "name": "Pedro Sousa",
        "github": "pebeside",
        "image": "pedro-sousa.webp"
    },
    {
        "name": "Rui Patinha",
        "github": "RuiPatinha",
        "image": "rui-patinha.webp"
    }
];

function createMember(member) {
    const card = document.createElement("article");
    card.className = "panel about-member";

    const portrait = document.createElement(
        member.image ? "img" : "div"
    );

    portrait.className = "about-portrait";

    if (member.image) {
        portrait.src = new URL(
            "../../assets/team/" + member.image,
            import.meta.url
        ).href;

        portrait.alt = "Illustrated portrait of " + member.name;
        portrait.loading = "lazy";
    } else {
        portrait.textContent = member.name
            .split(" ")
            .map(word => word[0])
            .join("");

        portrait.classList.add("about-initials");
        portrait.setAttribute("aria-hidden", "true");
    }

    const info = document.createElement("div");
    info.className = "about-member-info";

    const name = document.createElement("h3");
    name.textContent = member.name;

    const link = document.createElement("a");
    link.href = "https://github.com/" + member.github;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "about-github";
    link.setAttribute(
        "aria-label",
        "View " + member.name + " on GitHub (opens in a new tab)"
    );

    link.innerHTML = `
        <svg viewBox="0 0 16 16" fill="currentColor"
             aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54
                2.29 6.53 5.47 7.59.4.07.55-.17.55-.38
                0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49
                -2.69-.94-.09-.23-.48-.94-.82-1.13
                -.28-.15-.68-.52-.01-.53.63-.01 1.08.58
                1.23.82.72 1.21 1.87.87 2.33.66.07-.52
                .28-.87.51-1.07-1.78-.2-3.64-.89-3.64
                -3.95 0-.87.31-1.59.82-2.15-.08-.2
                -.36-1.02.08-2.12 0 0 .67-.21 2.2.82
                .64-.18 1.32-.27 2-.27s1.36.09 2 .27
                c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16
                1.92.08 2.12.51.56.82 1.27.82 2.15
                0 3.07-1.87 3.75-3.65 3.95.29.25.54
                .73.54 1.48 0 1.07-.01 1.93-.01 2.2
                0 .21.15.46.55.38A8.01 8.01 0 0016 8
                c0-4.42-3.58-8-8-8z"/>
        </svg>
        <span class="about-github-name"></span>
        <span class="about-external" aria-hidden="true">↗</span>
    `;

    link.querySelector(".about-github-name").textContent =
        member.github;

    info.append(name, link);
    card.append(portrait, info);

    return card;
}

export default function render(handlers = {}) {
    const main = clearMain();

    const page = document.createElement("div");
    page.className = "about-page";

    page.innerHTML = [
        '<div class="location-heading">',
        '    <button type="button" class="location-back" aria-label="Back to Dashboard">←</button>',
        '    <div>',
        '        <h1>About Us</h1>',
        '        <p class="muted">The project and the people behind it.</p>',
        '    </div>',
        '</div>',
        '<section class="panel about-intro">',
        '    <div class="about-brand"></div>',
        '    <h2>Family safety and journey tracking</h2>',
        '    <p class="muted">M3GAN Guardian helps families monitor children&#39;s journeys, manage safe zones and receive alerts. This version uses simulated location data.</p>',
        '</section>',
        '<section aria-labelledby="about-team-title">',
        '    <div class="about-team-heading">',
        '        <h2 id="about-team-title">Meet the developers</h2>',
        '    </div>',
        '    <div class="about-team"></div>',
        '</section>',
        '<footer class="about-bottom">',
        '    <div>',
        '        <strong>Built with</strong>',
        '        <div class="about-stack">',
        '            <span>Java</span><span>Spring Boot</span>',
        '            <span>JavaScript</span><span>HTML</span><span>CSS</span>',
        '        </div>',
        '    </div>',
        '    <div class="about-education">',
        '        <strong>Code for All_</strong>',
        '        <p>Software Engineering &amp; AI Bootcamp</p>',
        '        <p class="muted">Final Project · Class 11 · 2026</p>',
        '    </div>',
        '</footer>'
    ].join("\n");

    const logo = document.querySelector("header .brand svg");

    if (logo) {
        const wordmark = logo.cloneNode(true);
        wordmark.removeAttribute("aria-hidden");
        wordmark.setAttribute("role", "img");
        wordmark.setAttribute("aria-label", "M3GAN Guardian");

        page.querySelector(".about-brand").append(wordmark);
    }

    const grid = page.querySelector(".about-team");

    team.forEach(member => {
        grid.append(createMember(member));
    });

    page.querySelector(".location-back")
        .addEventListener("click", () => handlers.onBack?.());

    main.append(page);
}
