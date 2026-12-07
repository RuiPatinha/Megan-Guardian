// Two small tools the services share while they use fake data.
// When the services switch to fetch(), this file can be deleted too.

// Waits a bit, like a real network request
export function sleep(ms = 300) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Gives the next free id in a list: the biggest id + 1
// (a real database does this by itself)
export function nextId(list) {
    return list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}