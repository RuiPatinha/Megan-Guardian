export default function header() {
    const header = document.createElement("header");

    const pageTitle = document.createElement("h1");
    pageTitle.textContent = "M3GAN GUARDIAN";

    const nav = document.createElement("nav");
    nav.innerHTML = `<a href="/dashboard">Dashboard</a>
                     <a href="/children">Children</a>
                     <a href="/safezones">Safe Zones</a>
                     <a href="/routes">Routes</a>
                     <a href="/profile">Profile</a>
                     `;

    header.appendChild(pageTitle);
    header.appendChild(nav);

    return header;
}