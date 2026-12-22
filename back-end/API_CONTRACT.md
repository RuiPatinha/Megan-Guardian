# M3GAN Guardian - API contract

Base URL: `http://localhost:8080/api`

All requests and responses use JSON. All location data is simulated. Field names match the frontend (`lat`, `lng`, `radius`, `status`).

## Accounts

| Method | Path | Description | Status |
|---|---|---|---|
| POST | `/auth/register` | Create an account with an empty family, and log in | 201, 400, 409, 429 |
| POST | `/auth/login` | Log in | 200, 400, 401, 429 |
| POST | `/auth/demo` | Log in to the demo family | 200 |
| POST | `/auth/logout` | Log out | 204 |
| GET | `/auth/me` | The logged-in guardian | 200, 401 |
| PUT | `/auth/me` | Change the name and email (403 for the demo account) | 200, 400, 403, 409 |

Register (request). The password needs at least 8 characters, and login only uses `email` and `password`:

```json
{ "name": "Ana Silva", "email": "ana@example.com", "password": "..." }
```

Response:

```json
{ "name": "Ana Silva", "email": "ana@example.com", "demo": false }
```

- The login is a session cookie, so the browser must send requests with `credentials: "include"`.
- Every other endpoint gives `401` without a login, and `404` for data of another family.
- Every request except GET must send the value of the `XSRF-TOKEN` cookie in the `X-XSRF-TOKEN` header, or it gives `403`. Any GET brings the cookie.
- After 5 wrong passwords for the same email, login gives `429` for up to 15 minutes. There are also limits for each address and each email, and for creating accounts. The `Retry-After` header has the seconds to wait.

## Children

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/children` | List the children of the family | 200 |
| GET | `/children/{id}` | Get one child | 200, 404 |
| POST | `/children` | Create a child (`Location` header points to the new child) | 201, 400 |
| PUT | `/children/{id}` | Update a child | 200, 400, 404 |
| DELETE | `/children/{id}` | Delete a child, remove it from all zones and delete its events and routes | 204, 404 |

Request (POST, PUT). Only `name`, `age` and `avatarId` are used:

```json
{ "name": "Ana", "age": 10, "avatarId": "robot" }
```

- POST: the `id` is assigned by the server. A request that sends an `id` is rejected with `400`.
- PUT: the `id` comes from the path. `lat`, `lng` and `updatedAt` are not changed by an update.

Response:

```json
{
  "id": 1,
  "name": "Ana",
  "age": 10,
  "avatarId": "initial",
  "location": "School",
  "status": "SAFE",
  "lat": 38.7223,
  "lng": -9.1393,
  "updatedAt": "2026-12-07T08:20:00Z",
  "lastSosAt": null
}
```

- `status` is `SAFE`, `LATE` or `ALERT`. It becomes `ALERT` when an SOS is sent, and goes back to `SAFE` only when the SOS is resolved with `DELETE /children/{id}/sos`. Marking an `ALERT` event as read does not change the status. It becomes `LATE` when a trip takes longer than the route allows, and goes back to `SAFE` on arrival. An `ALERT` is never replaced by `LATE`.
- `avatarId` is optional: `initial` (default), `footballer`, `astronaut`, `robot`, `ballerina`, `princess` or `artist`. On PUT, omitting it keeps the current one.
- `location` is the name of the zone the child is in, or `"Unknown"`.
- `lat`, `lng` and `updatedAt` are `null` until a position is received.
- `updatedAt` is an ISO instant. The frontend formats it.
- `lastSosAt` is the ISO instant of the last SOS, or `null`. It changes on every SOS, so a client can notice a second one.

## Zones (shared between children)

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/zones` | List the zones of the family | 200 |
| GET | `/children/{id}/zones` | List the zones of a child | 200, 404 |
| POST | `/zones` | Create a zone | 201, 400 |
| PUT | `/zones/{zoneId}` | Update a zone (does not change `childIds`) | 200, 400, 404 |
| DELETE | `/zones/{zoneId}` | Delete a zone | 204, 404 |
| PUT | `/zones/{zoneId}/children/{childId}` | Assign a child to a zone | 204, 404 |
| DELETE | `/zones/{zoneId}/children/{childId}` | Remove a child from a zone | 204, 404 |

Request (POST, PUT):

```json
{ "name": "Home", "lat": 38.7223, "lng": -9.1393, "radius": 100 }
```

Response (a new zone starts with an empty `childIds`):

```json
{ "id": 1, "name": "Home", "lat": 38.7223, "lng": -9.1393, "radius": 100, "childIds": [1, 2] }
```

`radius` is in meters.

## Location, simulation and SOS

| Method | Path | Description | Status |
|---|---|---|---|
| POST | `/children/{id}/locations` | Send a new position | 201, 400, 404 |
| POST | `/children/{id}/simulation` | Walk the child to a zone (409 if already walking) | 201, 400, 404, 409 |
| DELETE | `/children/{id}/simulation` | Stop the route (404 if not running) | 204, 404 |
| POST | `/children/{id}/sos` | Create an SOS event (no body) | 201, 404 |
| DELETE | `/children/{id}/sos` | Resolve the SOS: marks the `ALERT` events as read and sets the child back to `SAFE` | 204, 404 |

The current position of a child is read from `GET /children/{id}` (`lat`, `lng`, `updatedAt`).

Position (request):

```json
{ "lat": 38.7370, "lng": -9.1425 }
```

Simulation (request):

```json
{ "toZoneId": 1 }
```

The zone must be assigned to the child, and the child must already have a position. The walk takes about 40 seconds and creates the `LEFT` and `ARRIVED` events on the way.

## Events

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/events?childId=1` | List events, newest first (`childId` is optional) | 200, 400 |
| GET | `/events/attention` | Unread SOS and late arrivals of the family, even old ones (100 at most) | 200 |
| GET | `/children/{id}/events` | List the events of a child, newest first | 200, 400, 404 |
| PATCH | `/events/{id}` | Mark as read | 200, 400, 404 |

The lists have 50 events. Use `limit` (1 to 100) to change that, and `before` to read the next page: `/children/1/events?before=7` gives the events older than event 7.

PATCH request:

```json
{ "read": true }
```

Event:

```json
{ "id": 7, "childId": 1, "type": "ARRIVED", "zone": "School", "time": "08:24", "read": false, "late": false }
```

- `type` is `ARRIVED`, `LEFT` or `ALERT` (SOS creates an `ALERT`).
- `zone` is `null` for an SOS outside any zone.
- `time` is `HH:mm`, as the frontend shows it.
- `late` is `true` only for an `ARRIVED` event at the end of a late trip.

## Routes (one child per route)

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/routes` | List all routes | 200 |
| GET | `/children/{id}/routes` | List the routes of a child | 200, 404 |
| POST | `/routes` | Create a route (404 if the child or a zone does not exist) | 201, 400, 404 |
| PUT | `/routes/{routeId}` | Update a route | 200, 400, 404 |
| DELETE | `/routes/{routeId}` | Delete a route | 204, 404 |

Request (POST, PUT). The response is the same with an `id`:

```json
{
  "childId": 1,
  "fromZoneId": 1,
  "toZoneId": 2,
  "expectedMinutes": 5,
  "lateAfter": 5,
  "schedule": [
    { "days": ["MON", "TUE", "WED", "THU", "FRI"], "time": "08:00" }
  ]
}
```

- `schedule` lists on which days and at what time the child leaves.
- A trip is matched to a route that starts in the zone the child left, is scheduled for today and has the closest time.
- A trip is late after `expectedMinutes + lateAfter` minutes.
- Deleting a zone also deletes the routes that use it.

## Trips

Trips are not created by the client: they come from the positions (leaving a zone starts a trip, arriving at a zone ends it). A trip takes its plan from a route of the child that starts in the zone it left. Without such a route, `to`, `eta`, `minutesLeft` and `progress` are `null` in the active trip.

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/children/{id}/trips/active` | The trip happening now (204 if there is none) | 200, 204, 404 |
| GET | `/children/{id}/trips` | Finished trips, newest first | 200, 404 |

Active trip:

```json
{ "from": "Home", "to": "School", "leftAt": "08:20", "eta": "08:25", "minutesLeft": 2, "progress": 60 }
```

Finished trip:

```json
{ "day": "Fri", "from": "School", "to": "Home", "minutes": 6, "result": "on time" }
```

- `progress` is the elapsed time as a percentage of `expectedMinutes` (0 to 100).
- `result` is `on time`, `early` or `late`, or `null` if the trip did not end where the route says.

## Validation

| Field | Rule |
|---|---|
| `name` | Required, not blank, 2 to 64 characters |
| `age` | 0 to 17 |
| `lat` | -90 to 90 |
| `lng` | -180 to 180 |
| `radius` | Greater than 0 |
| `expectedMinutes` | Greater than 0 |
| `lateAfter` | 0 or more |
| `fromZoneId`, `toZoneId` | Required and different |
| `days` | `MON` to `SUN`, at least one |
| `time` (schedule) | `HH:mm` |

An invalid request returns `400`.

## Errors

Every error has the same format, and the message can be shown to the user:

```json
{ "status": 404, "message": "Child not found" }
```

The exceptions are `401` without a login and `403` without the CSRF token, which have no body.
