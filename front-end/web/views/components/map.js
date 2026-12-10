// CARTO basemap key (free plan). Don't push this to a public repo.
const CARTO_KEY = "cb1_5n9w_1_b564c2b93ff234044f687bd1";

const MAP_STYLES = {
    light: {
        tiles: "light_all",
        zone: "#21734d",
        outline: "#ffffff",
        statuses: {
            SAFE: "#218653",
            LATE: "#d18b00",
            ALERT: "#d92d45"
        }
    },
    dark: {
        tiles: "dark_all",
        zone: "#7ee0b5",
        outline: "#0e0f13",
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

function getTileUrl(theme) {
    const style = MAP_STYLES[theme].tiles;

    return `https://basemaps.cartocdn.com/rastertiles/${style}/{z}/{x}/{y}.png?key=${CARTO_KEY}`;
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

    const start = center ?? markers[0] ?? zones[0] ?? {
        lat: 38.7223,
        lng: -9.1393
    };

    const map = L.map(container).setView(
        [start.lat, start.lng],
        zoom
    );

    const tiles = L.tileLayer(getTileUrl(currentTheme), {
        attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
        maxZoom: 19
    }).addTo(map);

    const zoneLayers = zones.map(zone => {
        return L.circle([zone.lat, zone.lng], {
            radius: zone.radius,
            color: style.zone,
            weight: 2,
            fillOpacity: 0.12
        })
            .addTo(map)
            .bindTooltip(zone.name);
    });

    const markerLayers = markers.map(marker => {
        const layer = L.circleMarker([marker.lat, marker.lng], {
            radius: 9,
            color: style.outline,
            weight: 3,
            fillColor: style.statuses[marker.status] ?? "#f2a7c3",
            fillOpacity: 1
        })
            .addTo(map)
            .bindTooltip(marker.name);

        return {
            layer,
            status: marker.status
        };
    });

    // Update the basemap without recreating the map.
    const themeObserver = new MutationObserver(() => {
        const nextTheme = getTheme();

        if (nextTheme === currentTheme) return;

        currentTheme = nextTheme;
        style = MAP_STYLES[currentTheme];

        tiles.setUrl(getTileUrl(currentTheme));

        zoneLayers.forEach(layer => {
            layer.setStyle({
                color: style.zone,
                fillColor: style.zone
            });
        });

        markerLayers.forEach(({ layer, status }) => {
            layer.setStyle({
                color: style.outline,
                fillColor: style.statuses[status] ?? "#f2a7c3"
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
