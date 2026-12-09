# M3GAN Guardian — Implementation Plan

## 1. Project Vision

M3GAN Guardian aims to provide parents and guardians with
a clear overview of their children's location, safety status
and scheduled activities.

The application should answer four essential questions:

- Where is my child?
- Where should my child be?
- Has my child arrived safely?
- Is there a situation that requires my attention?

The goal is to deliver a functional, responsive and visually
distinct application supported by custom backend business logic.

---

## 2. Development Objectives

### Functional Objectives

- Connect the frontend to the Java REST API.
- Manage children and their associated safe zones.
- Simulate location updates.
- Detect arrivals and departures automatically.
- Generate relevant safety events.
- Avoid duplicate alerts.
- Present scheduled activities and expected locations.

### Design Objectives

- Establish an original visual identity.
- Avoid generic dashboard templates.
- Maintain visual consistency across all pages.
- Provide a polished desktop and mobile experience.
- Make important information immediately accessible.
- Clearly distinguish normal, warning and critical states.

### Technical Constraints

- Java and Spring Boot.
- HTML, CSS and Vanilla JavaScript.
- Single Page Application architecture.
- In-memory data storage.
- Simulated location data.
- No production authentication.
- No React, Angular or Vue.
- Business logic processed by the backend.

---

## 3. Current Implementation Status

Status is based on the code and tests reviewed on
December 9, 2026.

| Component | Status |
|---|---|
| Spring Boot application | Operational |
| Children model and DTOs | Implemented |
| Children REST API | Implemented |
| Zones model and DTOs | Implemented |
| Zones REST API | Implemented |
| Events module | Developed in a separate branch |
| API contract | Available |
| Dashboard | MVP available |
| Children page | MVP available |
| Child Location page | MVP available |
| Leaflet map component | Implemented |
| CARTO API key configuration | Requires verification |
| Safe Zones page | Incomplete |
| Routes page | Incomplete |
| Profile page | Incomplete |
| Frontend REST API integration | Pending |
| Location simulator | Planned |
| Automatic geofencing | Planned |
| Calendar | Proposed |
| Responsive design | Requires improvement |
| About Us | Proposed |

Implementation does not imply full functional validation.

---

## 4. Application Architecture

### Backend Responsibilities

The backend is responsible for:

- Managing application data.
- Validating incoming requests.
- Managing relationships between children and zones.
- Processing location updates.
- Calculating safety states.
- Generating events and alerts.
- Processing scheduled activities.

### Frontend Responsibilities

The frontend is responsible for:

- Consuming the REST API.
- Rendering application views.
- Presenting maps and location information.
- Handling user interactions.
- Displaying events and alerts.
- Providing a responsive user experience.
- Presenting loading, empty and error states.

The frontend must not become responsible for the core
safety-related business logic.

### Communication Contract

All frontend and backend development should follow the
existing API contract:

[API_CONTRACT.md](back-end/API_CONTRACT.md)

Any changes to the contract must be discussed and agreed
upon before implementation.

---

## 5. Design System

A shared design system should be established before
redesigning individual pages.

### Visual Identity

- Original project logo and brand identity.
- Consistent colour palette.
- Defined typography hierarchy.
- Consistent iconography.
- Recognisable visual language.
- Clear and accessible status colours.

The application may retain its original inspiration without
reproducing the appearance of the M3GAN character.

### Shared Components

- Navigation.
- Buttons.
- Cards.
- Forms.
- Status indicators.
- Alert banners.
- Map containers.
- Empty states.
- Loading states.
- Error messages.

### Responsive Design

Desktop and mobile layouts should be designed according to
the needs of each screen size.

The mobile experience should not simply reproduce a smaller
version of the desktop interface.

### Acceptance Criteria

- [ ] Visual direction reviewed and approved.
- [ ] Desktop layout defined.
- [ ] Mobile layout defined.
- [ ] Consistent visual components.
- [ ] Readable typography and accessible contrast.
- [ ] No unintended horizontal scrolling.
- [ ] Touch-friendly interactive elements.

---

## 6. Application Views

### 6.1 Dashboard

Purpose: provide an immediate overview of family safety.

Requirements:

- Display all monitored children.
- Display current safety states.
- Present relevant warnings and alerts.
- Present current location information.
- Provide access to individual child details.
- Provide a clear overview of upcoming activities,
  when available.

### 6.2 Children

Purpose: manage monitored children.

Requirements:

- List children.
- Add a child.
- Edit child information.
- Remove a child with confirmation.
- Validate input.
- Access individual location details.
- Display associated safe zones.

### 6.3 Child Location

Purpose: provide detailed information about one child.

Requirements:

- Display current position on an interactive map.
- Display associated safe zones.
- Display the current safety status.
- Display the latest location update.
- Display recent events.
- Display expected activities, when available.
- Handle unavailable location information.

### 6.4 Safe Zones

Purpose: manage geographical safety areas.

Requirements:

- List existing safe zones.
- Create a zone using map coordinates.
- Define the zone name and radius.
- Edit and remove zones.
- Associate zones with children.
- Allow multiple children to share the same zone.

### 6.5 Calendar

Purpose: compare expected activities with actual location.

Proposed requirements:

- Display scheduled activities.
- Associate activities with children.
- Associate activities with safe zones.
- Define expected arrival times.
- Present completed and upcoming activities.
- Identify late arrivals.

The exact calendar data model and API endpoints must
be agreed upon by the team.

Recurring activities are optional enhancements.

### 6.6 Alerts and Events

Purpose: present relevant safety information.

Requirements:

- Display arrival events.
- Display departure events.
- Display critical alerts.
- Distinguish warnings from critical situations.
- Present unread events.
- Allow events to be marked as read.
- Avoid repeated notifications for the same condition.

### 6.7 About Us

Purpose: present the project and its development team.

Proposed requirements:

- Project motivation.
- Team member presentation.
- Project objectives.
- Technologies and development approach.
- Relevant repository or portfolio links.

---

## 7. Business Logic

### 7.1 Location Simulation

The application should simulate geographical movement
without requiring a physical GPS device.

The simulator should provide location updates that allow
the team to demonstrate realistic scenarios.

### 7.2 Geofencing

A safe zone is defined by:

- Latitude.
- Longitude.
- Radius in metres.

The backend should calculate whether a child's current
position is inside or outside an associated zone.

### 7.3 Zone Transitions

| Previous State | Current State | Result |
|---|---|---|
| Outside | Inside | ARRIVED event |
| Inside | Outside | LEFT event |
| Inside | Inside | No new transition event |
| Outside | Outside | No new transition event |

The first received position should establish an initial
state according to rules agreed upon by the team.

### 7.4 Safety Status

| Status | Proposed Meaning |
|---|---|
| SAFE | No active safety concern under the defined rules |
| LATE | An expected arrival time has been exceeded |
| ALERT | A situation requires immediate attention |

Being outside a safe zone does not automatically mean
that a child is in danger.

Safety rules should consider the expected activity,
location and current circumstances.

### 7.5 Duplicate Alert Prevention

The backend should distinguish a new safety condition
from an existing active condition.

Repeated location updates must not generate identical
alerts continuously.

### 7.6 Data Consistency

The implementation should follow the API contract when
creating, updating and deleting entities.

Removing a child should also remove its zone associations
and related events, as specified by the contract.

---

## 8. Frontend and Backend Integration

Replace simulated frontend services progressively.

### Children

- [ ] Connect GET children.
- [ ] Connect GET child by ID.
- [ ] Connect POST child.
- [ ] Connect PUT child.
- [ ] Connect DELETE child.

### Zones

- [ ] Connect GET zones.
- [ ] Connect GET zones by child.
- [ ] Connect POST zone.
- [ ] Connect PUT zone.
- [ ] Connect DELETE zone.
- [ ] Connect child assignment.
- [ ] Connect child removal from zone.

### Events

- [ ] Connect GET events.
- [ ] Connect GET events by child.
- [ ] Connect PATCH event read status.

### Location and Simulation

- [ ] Connect location updates where required.
- [ ] Connect simulation controls.
- [ ] Refresh location information.
- [ ] Refresh events and safety states.
- [ ] Integrate SOS if approved and implemented.

### Integration Quality

- [ ] Centralise API configuration.
- [ ] Handle unsuccessful HTTP responses.
- [ ] Handle unavailable backend services.
- [ ] Handle missing or invalid data.
- [ ] Remove obsolete mock data from integrated features.

---

## 9. Testing Strategy

### Backend Tests

- [x] Compile and package the Spring Boot application.
- [x] GET /api/children.
- [x] GET /api/zones.
- [x] GET /api/children/1/zones.
- [ ] Test remaining Children endpoints.
- [ ] Test remaining Zones endpoints.
- [ ] Test Events endpoints.
- [ ] Test invalid request bodies.
- [ ] Test unknown entity IDs.
- [ ] Test geographical distance calculations.
- [ ] Test zone transitions.
- [ ] Test duplicate alert prevention.
- [ ] Test scheduled arrival rules.

### Frontend Tests

- [ ] Verify all navigation links.
- [ ] Verify child management.
- [ ] Verify zone management.
- [ ] Verify interactive maps.
- [ ] Verify location updates.
- [ ] Verify alert presentation.
- [ ] Verify form validation.
- [ ] Verify empty states.
- [ ] Verify error handling.
- [ ] Check the browser console for unexpected errors.

### Responsive Tests

Proposed test viewport widths:

| Device | Width |
|---|---|
| Small mobile | 360px |
| Mobile | 390px |
| Tablet | 768px |
| Laptop | 1280px |
| Desktop | 1440px |

- [ ] Test Firefox.
- [ ] Test Chrome.
- [ ] Test on a physical mobile device.

---

## 10. End-to-End Demonstration

The target demonstration should represent a complete
child monitoring scenario.

1. Open the family dashboard.
2. Select a child.
3. Review the child's safe zones.
4. Start a simulated journey.
5. Detect departure from home.
6. Update the child's position.
7. Detect arrival at school.
8. Generate and display the corresponding events.
9. Verify the child's safety status.
10. Demonstrate a warning or alert scenario.

The scenario should demonstrate communication between
the frontend and backend rather than relying exclusively
on predefined frontend data.

---

## 11. Implementation Roadmap

| Phase | Objective | Status |
|---|---|---|
| 01 | Environment and repository preparation | Complete |
| 02 | Functional and technical review | In progress |
| 03 | Initial documentation | In progress |
| 04 | Design system | Pending |
| 05 | Desktop and mobile design | Pending |
| 06 | Shared interface components | Pending |
| 07 | Dashboard improvements | Pending |
| 08 | Children improvements | Pending |
| 09 | Child Location improvements | Pending |
| 10 | Safe Zones functionality | Pending |
| 11 | Calendar proposal and implementation | Pending |
| 12 | Alerts and Events presentation | Pending |
| 13 | About Us | Pending |
| 14 | REST API integration | Pending |
| 15 | Validation and error handling | Pending |
| 16 | Functional and responsive testing | Pending |
| 17 | Final documentation | Pending |
| 18 | Final presentation | Pending |

Backend and frontend tasks may be developed in parallel
when their interfaces and contracts have been agreed.

Task ownership must be coordinated with the development team.

---

## 12. Delivery Priorities

### Essential

- Functional frontend and backend integration.
- Children and safe zone management.
- Interactive location maps.
- Simulated movement.
- Automatic zone transition events.
- Relevant safety alerts.
- Original and consistent visual identity.
- Responsive desktop and mobile interface.

### Desirable

- Activity calendar.
- Scheduled arrival warnings.
- About Us page.
- SOS functionality.
- Additional interface improvements.

### Outside the Current Scope

- Physical tracking devices.
- Real GPS tracking.
- Production authentication.
- Persistent database storage.
- Native mobile applications.
- Production deployment.

---

## 13. Delivery Schedule

| Date | Target |
|---|---|
| December 9 | MVP review and requirements |
| December 10 | Design and development |
| December 11 | Development and integration |
| December 12 | Integration and testing |
| December 13 | Deliverable application |
| December 14 | Final improvements and rehearsal |
| December 15 | Final presentation |

The application should be deliverable by Sunday.

Monday should focus on improvements and presentation
preparation rather than essential unfinished functionality.

---

## 14. Development Workflow

1. Understand the requirement.
2. Review the existing implementation.
3. Define the expected behaviour.
4. Agree on interfaces and contracts.
5. Implement the functionality.
6. Test the implementation.
7. Review the changes.
8. Commit the completed work.
9. Present the changes for team review.
10. Integrate approved contributions.

Development should take place in individual branches.

Changes must not be merged into the main branch without
team coordination.

---

## 15. Definition of Done

A functionality is considered complete when:

- [ ] Its requirements are satisfied.
- [ ] It follows the agreed architecture.
- [ ] Its code is understandable and maintainable.
- [ ] Its expected behaviour has been tested.
- [ ] Relevant invalid inputs are handled.
- [ ] Its interface is usable on desktop and mobile,
  where applicable.
- [ ] It introduces no known regression.
- [ ] Documentation is updated when necessary.
- [ ] It is ready for team review.

---

## 16. Final Presentation

The presentation should last approximately 15 minutes
and include participation from every team member.

Proposed structure:

1. Project introduction.
2. Real-world problem.
3. Proposed solution.
4. Visual identity and design decisions.
5. Software architecture.
6. Backend business logic.
7. Development challenges and solutions.
8. Live application demonstration.
9. Future improvements.
10. Closing statement and questions.

---

## 17. Document Maintenance

This document should remain a living implementation plan.

Requirements, priorities, task ownership and implementation
status should be updated as the project evolves.

Proposed features must not be presented as completed
until they have been implemented and validated.