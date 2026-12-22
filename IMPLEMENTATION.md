# M3GAN Guardian — Implementation

## Architecture

M3GAN Guardian is divided into two parts: a Java Spring Boot
backend and a frontend built with HTML, CSS and Vanilla JavaScript.

```text
Frontend
    Views
    Controllers
    Services
        |
    REST API / JSON
        |
Backend
    REST Controllers
    Services
    Models and DTOs
    Repositories
        |
    PostgreSQL
```

The backend manages data and business logic. The frontend handles
user interaction, communicates with the API and displays the results.

## Backend

### Data storage

Children, zones, routes, trips and events are stored in PostgreSQL
through Spring Data JPA. Flyway creates the tables from the scripts
in `back-end/src/main/resources/db/migration`, and Hibernate only
checks that the models match them.

Deleting a child also deletes its events, trips, routes and zone
assignments. Deleting a zone also deletes its routes.

A simulation step and an SOS can change the same child at the same
time. Each change locks the child's row first, so one waits for the
other and no change is lost.

The connection is configured with `DB_URL`, `DB_USER` and
`DB_PASSWORD`. The default values match `docker-compose.yml`.

### Accounts and privacy

Each account belongs to a family, and children and zones belong to
that family. Passwords are stored as BCrypt hashes. The login is kept
in a session, with a cookie that JavaScript cannot read. Changes also
need a CSRF token, so other sites cannot send requests in the name of
a logged-in guardian.

Every endpoint needs a login, except the ones used to log in.
`FamilyAccessInterceptor` checks every id in the path before the
controller runs. Data from another family gives `404`, the same as
data that does not exist. Ids in the request body are checked by the
controllers and services.

The demo family is created by the database and has no password. It is
shared by everyone who chooses **Try the demo**.

### Children and safe zones

Each child has a name, age, avatar, safety status and last known
location.

Safe zones are geographical areas defined by coordinates and a
radius in metres. A child can be associated with several zones,
and a zone can be shared by multiple children.

A newly created child has no location. An initial position can
be set by selecting one of the child's assigned safe zones.

### Location simulation

Instead of using a physical GPS device, the backend simulates
movement towards a selected safe zone.

The simulator updates the child's coordinates every two seconds.
A complete simulation takes approximately 40 seconds.

The simulation can be stopped before reaching the destination,
allowing us to demonstrate interrupted and delayed journeys.

### Geofencing

The backend uses the Haversine formula to calculate the distance
between the child's position and the centre of a safe zone.

If the distance is within the zone's radius, the child is
considered inside that zone.

Events are generated when the child's position crosses
a zone boundary.

| Previous position | New position | Event |
|---|---|---|
| Outside | Inside | ARRIVED |
| Inside | Outside | LEFT |
| Inside | Inside | None |
| Outside | Outside | None |

This avoids generating repeated arrival or departure events
while a child remains in the same area.

### Routes and trips

A route describes a planned journey. A trip represents
an actual journey recorded from location updates.

A route contains:

- Child.
- Departure and destination zones.
- Weekdays and departure time.
- Expected journey duration.
- Additional time allowed before a delay is detected.

When a child leaves a safe zone, the backend starts a trip.
It looks for a route belonging to that child, departing
from the same zone and scheduled within 60 minutes of
the departure.

If several routes match, the one with the closest scheduled
departure time is selected.

A trip ends when the child enters a safe zone.

### Delay detection

A journey is considered late when its duration exceeds
the expected duration plus the allowed additional time.

For example, a journey expected to take 10 minutes with
a tolerance of 5 minutes becomes late after 15 minutes.

The backend calculates the estimated arrival time, remaining
time and journey progress.

Finished journeys are kept in the child's trip history.

### Safety states and SOS

| Status | Meaning |
|---|---|
| SAFE | No active warning under the current rules |
| LATE | A journey has exceeded its allowed duration |
| ALERT | An SOS requires attention |

Being outside a safe zone does not automatically mean
that a child is in danger.

An SOS creates an alert event and changes the child's status.

Marking an SOS as read does not end it. The child goes back to SAFE
only when the SOS is resolved. An SOS is never replaced by LATE.

### Errors

The services throw exceptions with a status and a message, and
`ErrorHandler` turns them into the same JSON format. The site shows
that message to the user. Unexpected errors are written to the log,
and the user only sees a general message.

### Login attempts

`LoginLimiter` counts the attempts by email and by address, and makes
the client wait up to 15 minutes. The counts are in memory, so they
work with one server and are cleared by a restart.

## Frontend

### Application structure

The frontend is a Single Page Application built without
an external JavaScript framework.

Views render the interface, controllers handle user interactions
and services communicate with the backend.

API configuration and HTTP request handling are shared
between services.

### Interface

The Dashboard provides an overview of the children,
their locations, safety states and recent activity.

On desktop, the Dashboard includes a map. On mobile,
the focus is on children and alerts, with the detailed
map available on the Child Location page.

Children can be displayed in grid or list view, with
custom avatars and access to their individual information.

The Calendar manages recurring journeys through weekly
and daily views.

### Maps

Leaflet is used to display interactive maps, child markers
and safe zone boundaries.

Map tiles are provided by OpenStreetMap.

### Themes

The application supports Light, Dark and Auto themes.

Auto mode selects the theme according to the device's
local time. The selected preference is saved in localStorage.

### Notifications

The frontend periodically requests updated child information
from the backend.

When a safety state changes, the notification service can
display a delay notification or an SOS dialog.

Notifications are not repeatedly displayed while the state
remains unchanged. A new SOS during an ALERT is noticed by its time,
and its alert replaces the one that is still open.

### Activity history

Events are loaded in pages of 50, and the child page asks for older
ones with **Show more**. The dashboard also asks for the unread SOS and
late arrivals, so an old one is not forgotten.

### Connection handling

If the backend becomes unavailable, the Dashboard keeps
the last successfully received data and displays a warning.

When the connection returns, updates resume automatically.

### Profile

The guardian can change the name and the email used to log in.
The profile of the demo account cannot be changed.

## Testing

The backend tests run the application on a temporary PostgreSQL
database, created with Testcontainers. They cover zone crossings,
trips and delays, SOS priority, child updates, distance
calculations, data storage, login and privacy. The privacy test
tries every endpoint with the account of another family.

The browser tests in `e2e` open the application in Chrome with
Playwright. They cover the login, the session, the privacy between
families, a second SOS and the older events.

GitHub runs all of them on every push to `main`.

Manual testing covered:

- Child creation, editing and initial location setup.
- Safe zone creation, editing and child associations.
- Calendar schedules.
- Location simulation and zone transitions.
- Journey history and delay detection.
- SOS notifications and navigation.
- Backend connection loss and recovery.
- Profile and theme settings.
- Desktop and simulated mobile layouts in Firefox.

Further automated testing, physical mobile device testing
and cross-browser testing would be useful.

## Future Improvements

- Use road-based routes instead of simulated direct movement.
- Calculate journey durations using distance and travel conditions.
- Support schedule start and end dates, holidays, temporary
  suspensions and changes to individual occurrences.
- Integrate real GPS location updates.
- Add password recovery and email confirmation.
- Support multiple guardians and background notifications.
- Review location privacy and map provider API key configuration.

## API Reference

See [API_CONTRACT.md](back-end/API_CONTRACT.md) for the
available endpoints, request formats and validation rules.
