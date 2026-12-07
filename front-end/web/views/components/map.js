

const STATUS_COLORS = { SAFE: "#7ee0b5", LATE: "#ffc857", ALERT: "#ff5c6c" };

export function createMap(container, { zones = [], markers = [], center, zoom = 14 } = {}) {
    if (!window.Leaflet) {
        container.textContent = "Map unavailable: Leaflet is not loaded.";
        return null;
    }


    const start = center ?? markers[0] ?? zones[0] ?? { lat: 38.7223, lng: -9.1393 };
    const map = Leaflet.map(container).setView([start.lat, start.lng], zoom);

    // Credit to OpenStreetMap and CARTO is required.
    Leaflet.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
        maxZoom: 19,
    }).addTo(map);

    zones.forEach((zone) => {
        Leaflet.circle([zone.lat, zone.lng], {
            radius: zone.radius,
            color: "#7ee0b5",
            weight: 2,
            fillOpacity: 0.12,
        })
            .addTo(map)
            .bindTooltip(zone.name);
    });

    markers.forEach((marker) => {
        Leaflet.circleMarker([marker.lat, marker.lng], {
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