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
| Children management | MVP available |
| Interactive location map | MVP available |
| Safe zone management | Backend implemented |
| Child location history | Simulated data |
| Event management | In development |
| Location simulation | Planned |
| Automatic geofencing | Planned |
| Smart safety alerts | Planned |
| Activity calendar | Proposed |
| Responsive interface | In development |

## Technology Stack

### Backend

- Java
- Spring Boot
- Maven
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

## Getting Started

### Prerequisites

- Java Development Kit (JDK)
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

The backend runs at:

http://localhost:8080

### Start the Frontend

Open a separate terminal:

```bash
cd front-end/web
python3 -m http.server 5500
```

Open the application in your browser:

http://localhost:5500

## API Documentation

The REST API contract defines the available and planned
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

The application should not be relied upon as a real-world
child safety or emergency monitoring system.

## Development Team

Developed collaboratively as the final project of our
Full Stack Software Development course.

## Project Status

Under active development.