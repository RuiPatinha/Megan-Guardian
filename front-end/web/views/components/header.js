export default function header({ onLogout }) {
    const header = document.createElement("header");

    header.innerHTML = `
        <a class="brand" href="/" aria-label="M3GAN Guardian - Home">

            <svg class="bold-wordmark"
                 viewBox="0 0 174 65"
                 width="128"
                 height="48"
                 aria-hidden="true">

                <g fill="currentColor">

                    <path d="M2.38 41H9.64V27.83
                             C9.64 25.56 9.45 20.76 9.37 16.74
                             C10.42 21.05 11.67 25.58 12.39 27.83
                             L16.8 41H22.85L27.19 27.83
                             C27.93 25.5 29.22 20.76 30.23 16.39
                             C30.15 20.51 29.96 25.52 29.96 27.83
                             V41H37.24V10.44H25.94L22.11 22.34
                             C21.49 24.43 20.55 28.82 19.85 32.47
                             C19.13 28.82 18.19 24.43 17.55 22.34
                             L13.66 10.44H2.38Z"/>

                    <path d="M95.34 41.41
                             C103.18 41.41 108.8 36.53 108.8 28.37
                             V24.35H95.69V29.66H101.8
                             C101.72 32.98 99.45 35.05 95.41 35.05
                             C90.79 35.05 88.08 31.63 88.08 25.68
                             C88.08 19.77 90.94 16.39 95.39 16.39
                             C98.4 16.39 100.45 17.89 101.15 20.41
                             H108.47
                             C107.71 14.32 102.28 10.03 95.26 10.03
                             C87.12 10.03 80.68 15.8 80.68 25.78
                             C80.68 35.44 86.61 41.41 95.34 41.41Z

                             M109.09 41H117.13L119.12 34.5
                             H129.29L131.36 41H139.48
                             L128.98 10.44H119.28Z

                             M120.82 28.96L121.23 27.65
                             C122.24 24.18 123.14 20.33 124.06 16.21
                             C125.05 20.31 126.05 24.16 127.12 27.65
                             L127.53 28.96Z

                             M141.83 41H149.25V28.35
                             C149.25 26.42 149.04 23.1 148.8 19.47
                             C150.5 23.12 151.63 25.42 153.43 28.35
                             L161.25 41H169.22V10.44H161.8
                             V23.45
                             C161.8 25.58 162.03 29.09 162.23 32.14
                             C160.94 28.82 159.67 26.5 158.31 24.25
                             L149.78 10.44H141.83Z"/>

                </g>

                <g transform="translate(43 4)">

                    <path d="M5 5 H29 L13 21 L29 37 H5"
                          fill="none"
                          stroke="#2860da"
                          stroke-width="6.4"
                          stroke-linecap="round"
                          stroke-linejoin="round"/>

                    <g fill="#2860da"
                       stroke="#faf8f3"
                       stroke-width="1.7">

                        <circle cx="5" cy="5" r="5"/>
                        <circle cx="13" cy="21" r="4.2"/>
                        <circle cx="5" cy="37" r="5"/>

                    </g>

                    <g fill="#faf8f3">
                        <circle cx="5" cy="5" r="1.7"/>
                        <circle cx="5" cy="37" r="1.7"/>
                    </g>

                </g>

                <text x="91"
                      y="60"
                      text-anchor="middle"
                      fill="currentColor"
                      font-family="Inter, Arial, sans-serif"
                      font-size="10"
                      font-weight="600"
                      letter-spacing="4.7">GUARDIAN</text>

            </svg>

        </a>

        <button class="menu-toggle"
                type="button"
                aria-expanded="false"
                aria-controls="main-navigation">
            Menu
        </button>

        <nav id="main-navigation">
            <a href="/">Dashboard</a>
            <a href="/children">Children</a>
            <a href="/safezones">Safe Zones</a>
            <a href="/calendar">Calendar</a>
            <a href="/profile">Profile</a>
            <a href="/settings">Settings</a>
            <a href="/about">About Us</a>
            <button type="button" class="btn logout">Log out</button>
        </nav>
    `;

    const menuButton = header.querySelector(".menu-toggle");
    const nav = header.querySelector("nav");
    const brand = header.querySelector(".brand");

    function closeMenu() {
        header.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
    }

    menuButton.addEventListener("click", () => {
        const isOpen = header.classList.toggle("menu-open");
        menuButton.setAttribute("aria-expanded", isOpen);
    });

    nav.addEventListener("click", event => {
        if (event.target.closest("a")) {
            closeMenu();
        }
    });

    brand.addEventListener("click", closeMenu);

    header.querySelector(".logout").addEventListener("click", () => {
        closeMenu();
        onLogout();
    });

    return header;
}
