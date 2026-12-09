// CARTO basemap key (free plan). Don't push this to a public repo.
const CARTO_KEY = "cb1_5n9w_1_b564c2b93ff234044f687bd1";

const STATUS_COLORS = { SAFE: "#7ee0b5", LATE: "#ffc857", ALERT: "#ff5c6c" };

export function createMap(container, { zones = [], markers = [], center, zoom = 14 } = {}) {
    if (!window.L) {
        container.textContent = "Map unavailable: Leaflet is not loaded.";
        return null;
    }

    const start = center ?? markers[0] ?? zones[0] ?? { lat: 38.7223, lng: -9.1393 };
    const map = L.map(container).setView([start.lat, start.lng], zoom);

    // Dark CARTO tiles. Credit to OpenStreetMap and CARTO is required.
    L.tileLayer(`https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=${CARTO_KEY}`, {
        attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
        maxZoom: 19,
    }).addTo(map);

    // Safe zones: green circles with their name on hover
    zones.forEach((zone) => {
        L.circle([zone.lat, zone.lng], {
            radius: zone.radius,
            color: "#7ee0b5",
            weight: 2,
            fillOpacity: 0.12,
        })
            .addTo(map)
            .bindTooltip(zone.name);
    });

    // Children: a dot coloured by their status
    markers.forEach((marker) => {
        L.circleMarker([marker.lat, marker.lng], {
            radius: 9,
            color: "#0e0f13",
            weight: 3,
            fillColor: STATUS_COLORS[marker.status] ?? "#f2a7c3",
            fillOpacity: 1,
        })
            .addTo(map)
            .bindTooltip(marker.name);
    });

    return map;
}