export const parent = {
    id: 1,
    name: "Parent",
    email: "parent@email.com",
};

// Children. status: "SAFE" | "LATE" | "ALERT"
// lat/lng is the tracker's last position (null = no position yet)
export const children = [
    { id: 1, name: "Leo", age: 10, location: "School", status: "SAFE", updatedAt: "15:41", lat: 38.7223, lng: -9.1393 },
    { id: 2, name: "Mia", age: 8, location: "Home → School", status: "LATE", updatedAt: "15:43", lat: 38.7185, lng: -9.1365 },
];

// Safe zones. radius in metres
export const zones = [
    { id: 1, name: "Home", address: "", lat: 38.7139, lng: -9.1334, radius: 100, childIds: [1, 2] },
    { id: 2, name: "School", address: "", lat: 38.7223, lng: -9.1393, radius: 150, childIds: [1, 2] },
    { id: 3, name: "Grandma's house", address: "", lat: 38.708, lng: -9.145, radius: 80, childIds: [1, 2] },
    { id: 4, name: "Soccer field", address: "", lat: 38.7527, lng: -9.1847, radius: 150, childIds: [1] },
    { id: 5, name: "Maya's house", address: "", lat: 38.72, lng: -9.14, radius: 50, childIds: [2] },
];

// Today's simulated events, newest first.
// Each event has a unique ID and follows the REST API contract.
// Type: "LEFT" | "ARRIVED" | "ALERT"
export const events = [
    { id: 5, childId: 2, type: "ALERT", zone: null, time: "15:43", read: false, late: false },
    { id: 4, childId: 2, type: "ARRIVED", zone: "School", time: "08:35", read: false, late: true },
    { id: 3, childId: 1, type: "ARRIVED", zone: "School", time: "08:26", read: false, late: false },
    { id: 2, childId: 2, type: "LEFT", zone: "Home", time: "08:05", read: true, late: false },
    { id: 1, childId: 1, type: "LEFT", zone: "Home", time: "08:00", read: true, late: false },
];

// Saved routes. schedule = on which days, at what time he leaves
export const routes = [
    {
        id: 1,
        childId: 1,
        fromZoneId: 1,
        toZoneId: 2,
        expectedMinutes: 5,
        lateAfter: 5,
        schedule: [
            { days: ["MON", "TUE", "WED", "THU", "FRI"], time: "08:00" },
        ],
    },
    {
        id: 2,
        childId: 1,
        fromZoneId: 2,
        toZoneId: 1,
        expectedMinutes: 6,
        lateAfter: 5,
        schedule: [
            { days: ["MON", "TUE", "WED", "THU"], time: "17:00" },
            { days: ["FRI"], time: "13:00" },
        ],
    },
    {
        id: 3,
        childId: 2,
        fromZoneId: 1,
        toZoneId: 2,
        expectedMinutes: 15,
        lateAfter: 5,
        schedule: [
            { days: ["MON", "TUE", "WED", "THU", "FRI"], time: "08:05" },
        ],
    },
    {
        id: 4,
        childId: 2,
        fromZoneId: 2,
        toZoneId: 1,
        expectedMinutes: 15,
        lateAfter: 5,
        schedule: [
            { days: ["MON", "TUE", "WED", "THU", "FRI"], time: "16:00" },
        ],
    },
];

// The trip happening right now (the real backend will work this out from the tracker)
export const activeTrip = {
    from: "Home", to: "School", leftAt: "08:20", eta: "08:25", minutesLeft: 2, progress: 60,
};

// Finished trips
export const recentTrips = [
    { day: "Fri", from: "School", to: "Home", minutes: 6, result: "on time" },
    { day: "Fri", from: "Home", to: "School", minutes: 4, result: "early" },
    { day: "Thu", from: "School", to: "Home", minutes: 14, result: "late" },
];