// OpenStreetMap needs no API key. Dark mode is done in styles.css.
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const MAP_STYLES = {
    light: {
        zone: "#21734d",
        outline: "#ffffff",
        statuses: {
            SAFE: "#218653",
            LATE: "#d18b00",
            ALERT: "#d92d45"
        }
    },
    dark: {
        zone: "#7ee0b5",
        outline: "#101823",
        statuses: {
            SAFE: "#7ee0b5",
            LATE: "#ffc857",
            ALERT: "#ff5c6c"
        }
    }
};

function getTheme() {
    return document.documentElement.dataset.theme === "dark"
        ? "dark"
        : "light";
}

function hasPosition(item) {
    return item &&
        Number.isFinite(item.lat) &&
        Number.isFinite(item.lng) &&
        Math.abs(item.lat) <= 90 &&
        Math.abs(item.lng) <= 180;
}

// A reported SOS takes priority over the location status.
function getMarkerStatus(marker) {
    return marker.sosReported === true
        ? "ALERT"
        : marker.status;
}

function createLabel(text) {
    const label = document.createElement("span");
    label.textContent = text;
    return label;
}

export function createMap(
    container,
    { zones = [], markers = [], center, zoom = 14 } = {}
) {
    if (!window.L) {
        container.textContent =
            "Map unavailable: Leaflet is not loaded.";
        return null;
    }

    let currentTheme = getTheme();
    let style = MAP_STYLES[currentTheme];

    const validZones = zones.filter(zone =>
        hasPosition(zone) &&
        Number.isFinite(zone.radius) &&
        zone.radius > 0
    );

    const validMarkers = markers.filter(hasPosition);

    const start = [
        center,
        ...validMarkers,
        ...validZones
    ].find(hasPosition) ?? {
        lat: 38.7223,
        lng: -9.1393
    };

    const map = L.map(container).setView(
        [start.lat, start.lng],
        zoom
    );

    L.tileLayer(TILE_URL, {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);


    const zoneLayers = validZones.map(zone => {
        const area = L.circle([zone.lat, zone.lng], {
            radius: zone.radius,
            color: style.zone,
            fillColor: style.zone,
            weight: 2,
            fillOpacity: 0.10
        }).addTo(map);

        const pin = L.circleMarker([zone.lat, zone.lng], {
            radius: 5,
            color: style.zone,
            fillColor: style.outline,
            weight: 2,
            fillOpacity: 1
        }).addTo(map).bindTooltip(createLabel(zone.name), {
            permanent: true,
            direction: "top",
            offset: [0, -7],
            className: "guardian-zone-label"
        });

        return { area, pin };
    });

    const markerLayers = validMarkers.map(marker => {
        const status = getMarkerStatus(marker);

        const layer = L.circleMarker([marker.lat, marker.lng], {
            radius: 11,
            color: style.outline,
            weight: 3,
            fillColor: style.statuses[status] ?? "#8592a3",
            fillOpacity: 1
        })
            .addTo(map)
            .bringToFront()
            .bindTooltip(createLabel(marker.name), {
                permanent: true,
                direction: "right",
                offset: [14, 0],
                className: "guardian-child-label"
            });

        return {
            id: marker.id,
            layer,
            status
        };
    });

    // Update an existing child marker without recreating the map.
    map.updateChildStatus = function (child) {
        const marker = markerLayers.find(
            marker => marker.id === child.id
        );

        if (!marker) return;

        marker.status = getMarkerStatus(child);

        marker.layer.setStyle({
            fillColor: style.statuses[marker.status] ?? "#8592a3"
        });
    };

    // Update the child's position without recreating the map.
    map.updateChildPosition = function (child) {
        if (!hasPosition(child)) return;

        const marker = markerLayers.find(
            marker => marker.id === child.id
        );

        if (!marker) return;

        marker.layer.setLatLng([child.lat, child.lng]);
        map.updateChildStatus(child);
    };

    // Update the map colours without recreating the map.
    const themeObserver = new MutationObserver(() => {
        const nextTheme = getTheme();

        if (nextTheme === currentTheme) return;

        currentTheme = nextTheme;
        style = MAP_STYLES[currentTheme];

        zoneLayers.forEach(({ area, pin }) => {
            area.setStyle({
                color: style.zone,
                fillColor: style.zone
            });

            pin.setStyle({
                color: style.zone,
                fillColor: style.outline
            });
        });

        markerLayers.forEach(({ layer, status }) => {
            layer.setStyle({
                color: style.outline,
                fillColor: style.statuses[status] ?? "#8592a3"
            });
        });
    });

    themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"]
    });

    map.on("unload", () => {
        themeObserver.disconnect();
    });

    return map;
}
