# M3GAN Guardian

> Stay connected. Stay informed. Stay reassured.

## About the Project

M3GAN Guardian is a family safety and location monitoring
application developed as the final project of our Full Stack
Software Development course.

Inspired by the concept of M3GAN, the application aims to help
parents and guardians monitor their children's whereabouts,
manage safe locations and receive relevant safety alerts.

The project combines a responsive web interface with a Java
REST API, focusing on usability, software architecture and
custom business logic.

## Motivation

Knowing whether a child has arrived safely at school, returned
home or reached a scheduled activity can bring peace of mind
to parents and guardians.

M3GAN Guardian aims to provide this information through a
centralised, accessible and intuitive application.

## Features

| Feature | Development status |
|---|---|
| Family dashboard | MVP available |
| Children management | Backend implemented |
| Interactive location map | MVP available |
| Safe zone management | Backend implemented |
| Location simulation | Backend implemented |
| Automatic geofencing | Backend implemented |
| Arrival, departure and SOS events | Backend implemented |
| Child status (safe, late, alert) | Backend implemented |
| Routes and weekly schedules | Backend implemented |
| Trips and late detection | Backend implemented |
| Activity calendar | MVP available |
| Responsive interface | MVP available |

"Backend implemented" means the REST API is ready. Some frontend
pages still use simulated data until the integration is complete.

## Technology Stack

### Backend

- Java 17
- Spring Boot
- Maven (wrapper included)
- REST API
- JSON
- In-memory data storage

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript
- Single Page Application (SPA)
- Leaflet
- CARTO and OpenStreetMap

### Development Tools

- Git
- GitHub
- IntelliJ IDEA
- Visual Studio Code

## Architecture

The application follows a layered architecture with a clear
separation between presentation and business logic.

```text
Frontend
    Views
    Controllers
    Services
        |
    HTTP / JSON
        |
Backend
    REST Controllers
    Services
    Models and DTOs
    In-memory storage
```

The frontend is responsible for consuming and presenting data.

The backend is responsible for data management, validation
and application-specific business logic.

### Backend Highlights

- **Geofencing:** each new position is compared with the safe zones
  of the child (Haversine distance). Events are created only when
  the child enters or leaves a zone.
- **Location simulator:** there is no real GPS, so a scheduled task
  walks a child to a zone, one step every 2 seconds.
- **Trips:** a trip starts when the child leaves a zone and ends on
  arrival. If a route starts in that zone, the trip is checked
  against it and the child can be marked as late.
- **SOS:** the child stays in alert until the parent marks the
  alert as read.

## Getting Started

### Prerequisites

- Java Development Kit (JDK) 17 or newer
- Git
- Python 3 (for the local frontend development server)
- A modern web browser

### Clone the Repository

```bash
git clone git@github.com:Lucas-Souza12/Megan-Guardian.git
cd Megan-Guardian
```

### Start the Backend

```bash
cd back-end
./mvnw spring-boot:run
```

The REST API runs at:

http://localhost:8080/api

The data is kept in memory, so restarting the backend restores the
sample data.

### Run the Tests

```bash
cd back-end
./mvnw test
```

### Start the Frontend

Open a separate terminal:

```bash
cd front-end/web
python3 -m http.server 5500
```

Open the application in your browser:

http://localhost:5500

## API Documentation

The REST API contract defines the available
endpoints, request formats, responses and validation rules.

See the [API Contract](back-end/API_CONTRACT.md).

## Development Roadmap

The implementation plan, development priorities and acceptance
criteria are documented in [IMPLEMENTATION.md](IMPLEMENTATION.md).

## Project Scope

This project is currently developed as an educational
application using simulated location data.

Real GPS tracking, production authentication and persistent
database storage are outside the current delivery scope.

Planned as future work: start and end dates for routines, changing
or cancelling an activity on a specific date, school holidays and
public holidays.

The application should not be relied upon as a real-world
child safety or emergency monitoring system.

## Development Team

Developed collaboratively as the final project of our
Full Stack Software Development course.

| Name | GitHub |
|---|---|
| Lucas Souza | [Lucas-Souza12](https://github.com/Lucas-Souza12) |
| Rui Lima | [rmcustodiolima](https://github.com/rmcustodiolima) |
| Pedro Fonseca | [Fonsecaa99](https://github.com/Fonsecaa99) |
| Pedro Sousa | [pebeside](https://github.com/pebeside) |
| Rui Patinha | [RuiPatinha](https://github.com/RuiPatinha) |

## Project Status

Under active development.