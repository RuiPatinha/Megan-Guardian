# M3GAN Guardian

[![Tests](https://github.com/RuiPatinha/Megan-Guardian/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/RuiPatinha/Megan-Guardian/actions/workflows/tests.yml)

> Stay connected. Stay informed. Stay reassured.

**A team project.** Built by a team of five as our final project at the
Code for All_ Software Engineering & AI Bootcamp in Porto (December 2026).
This repository is a public copy of our team's repository, with the full
commit history, so every team member's work stays credited.
See [Team](#team) below.

M3GAN Guardian is a family safety and location monitoring application
developed as the final project of our Full Stack Software Development course.

The idea is to help parents keep track of their children's locations,
daily routines and journeys, and receive alerts when something
requires their attention.

![Family dashboard with an SOS alert, the children and the map](docs/images/dashboard-desktop.png)

## Features

- Accounts with login. Each family only sees its own data.
- Demo family, to try the application without an account.
- Family dashboard.
- Children management and custom avatars.
- Interactive maps and safe zones.
- Location and journey simulation.
- Automatic arrival and departure detection.
- Calendar with recurring weekly schedules.
- Journey history and delay detection.
- SOS notifications.
- Responsive desktop and mobile layouts.
- Light, Dark and Auto themes.
- Profile and settings.

## Screenshots

| Child location and simulation | SOS alert (dark theme) | Mobile |
|---|---|---|
| <img src="docs/images/child-location.png" alt="Child page with map, safe zones and activity" width="300"> | <img src="docs/images/sos-alert.png" alt="SOS alert with the last known location" width="380"> | <img src="docs/images/dashboard-mobile.png" alt="Dashboard on a phone" width="170"> |

## Languages and Technologies

- **Languages:** Java 17, JavaScript, HTML, CSS
- **Backend:** Spring Boot, Spring Security, Spring Data JPA, Maven, REST API
- **Database:** PostgreSQL, Flyway, Docker
- **Tests:** JUnit, Testcontainers, Playwright, GitHub Actions
- **Frontend:** Vanilla JavaScript single-page application
- **Maps:** Leaflet, OpenStreetMap
- **Collaboration:** Git, GitHub, Discord

## Getting Started

> [!IMPORTANT]
> - Docker must be running before you start the backend or run the tests.
> - Port `8080` must be free.
> - The maps need an internet connection.

### Requirements

- JDK 17 or newer
- Docker (Docker Desktop on Windows and macOS)
- Git
- Google Chrome and Node.js 22 or newer, only for the browser tests

Maven is not required: the project includes the Maven Wrapper.

### 1. Clone the repository

```bash
git clone https://github.com/RuiPatinha/Megan-Guardian.git
cd Megan-Guardian
```

### 2. Start the database

```bash
docker compose up -d
```

PostgreSQL runs on port `5433`. The tables and the sample family are created
when the backend starts for the first time.

### 3. Start the application

```bash
cd back-end
./mvnw spring-boot:run
```

On Windows, use `.\mvnw.cmd spring-boot:run`.

Application: http://localhost:8080

The backend also serves the site. Create an account, or choose
**Try the demo** to see the sample family.

Live Server also works: open the `front-end/web` folder in Visual Studio Code
and start it on port `5500`, with the backend running.

### Stop or reset the data

From the project folder:

```bash
docker compose down      # stops the database and keeps the data
docker compose down -v   # deletes the data; the sample family comes back
```

### Run the tests

From the `back-end` folder:

```bash
./mvnw test
```

On Windows, use `.\mvnw.cmd test`.

The browser tests open the application in Chrome. From the `e2e` folder:

```bash
npm ci
npm test
```

All the tests use a temporary database, so your data is not touched.
GitHub also runs them on every push to `main` and on every pull request.

## Put It Online

**There is no live version for now.** The application is ready to go online,
but it needs a hosting service, which is not set up. To try it, follow
[Getting Started](#getting-started) and run it on your computer.

For anyone who wants to host it, the `Dockerfile` builds one image with the API and the site. It needs a
PostgreSQL database and these variables:

| Variable | Value |
|---|---|
| `DB_URL` | `jdbc:postgresql://host/database?sslmode=require` |
| `DB_USER` | The database user |
| `DB_PASSWORD` | The database password |
| `PORT` | The port, usually set by the host (`8080` by default) |

The host must receive HTTPS, because the login cookie is only sent over a
secure connection. The demo family goes back to the sample data every day
at 4:00 (Lisbon time) and every time the application starts.

## Current Limitations

Location data is simulated. A simulated walk stops if the backend restarts,
and the child stays at the last stored position.

Real GPS tracking is not implemented, and an SOS is sent from the guardian's
account, not from a child's phone.

There is no password recovery or email confirmation.
Restarting the backend ends every login, but the data is kept.

The application is not intended for real-world emergency monitoring.

## Documentation

- [Implementation](IMPLEMENTATION.md)
- [API Contract](back-end/API_CONTRACT.md)

## Team

- [Lucas Souza](https://github.com/Lucas-Souza12)
- [Rui Lima](https://github.com/rmcustodiolima)
- [Pedro Fonseca](https://github.com/Fonsecaa99)
- [Pedro Sousa](https://github.com/pebeside)
- [Rui Patinha](https://github.com/RuiPatinha)

This was a team effort: every member worked on it, and the commit history
shows who built what.

### My contribution (Rui Patinha)

I built the **safe zones back end**: the `Zone` model, DTOs and converters,
the in-memory `ZoneService` with its `ZoneNotFoundException`, and the
`ZoneController` REST endpoints for creating, reading, updating and deleting
zones and assigning children to them. I also aligned the sample zone data
with the front end.
