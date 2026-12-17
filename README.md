# M3GAN Guardian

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

## Features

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

## Technologies

**Backend:** Java 17, Spring Boot, Maven and REST API.

**Frontend:** HTML, CSS, Vanilla JavaScript, Leaflet, CARTO
and OpenStreetMap.

## Getting Started

### Requirements

- JDK 17
- Maven
- Git
- Visual Studio Code with Live Server

### Clone the repository

```bash
git clone https://github.com/RuiPatinha/Megan-Guardian.git
cd Megan-Guardian
```

### Start the backend

```bash
cd back-end
mvn spring-boot:run
```

API: http://localhost:8080/api

### Start the frontend

Open `front-end/web` in Visual Studio Code and start
Live Server from `index.html` on port 5500.

Application: http://localhost:5500

Keep both servers running. Internet access is required for the maps.

### Run the tests

From the repository root:

```bash
cd back-end
mvn test
```

## Current Limitations

Location data is simulated and backend data is stored in memory.
Restarting the backend restores the initial data.

Real GPS tracking, authentication and persistent storage
are not implemented.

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
