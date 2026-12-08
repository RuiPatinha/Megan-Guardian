import { zones } from "../fakeData.js";
import { sleep, nextId } from "./fakeServer.js";

export function getZones() {
    sleep(300);
    return zones;
}

export function getZone(id) {
    sleep(300);
    return zones.find((zone) => zone.id === id);
}

export function addZone(newZone) {

    sleep(300);
    newZone.id = nextId(zones);
    zones.push(newZone);
    return newZone;
}

export function removeZone(id) {
    sleep(300);
    zones = zones.filter((zone) => zone.id !== id);
    return zones;
}

export function addChildToZone(zoneId, childId) {
    sleep(300);
    const zone = zones.find((zone) => zone.id === zoneId);

    if (!zone) {
        throw new Error("Zone not found");
    }

    if (!zone.childIds.includes(childId)) {
        zone.childIds.push(childId);
    }
    return zone;
}

export function removeChildFromZone(zoneId, childId) {
    sleep(300);
    const zone = zones.find((zone) => zone.id === zoneId);
    if (!zone) throw new Error("Zone not found");
    zone.childIds = zone.childIds.filter((id) => id !== childId);
    return zone;
}

export default {
    getZones,
    getZone,
    addZone,
    removeZone,
    addChildToZone,
    removeChildFromZone,
};

