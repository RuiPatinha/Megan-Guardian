package com.m3gan.guardian.services;

import com.m3gan.guardian.security.LoggedInGuardian;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

/** Tries every endpoint without a login and with the account of another family. New endpoints are included. */
class FamilyPrivacyTest extends ServiceTestBase {

    private static final Set<String> PUBLIC = Set.of(
            "GET /api", "POST /api/auth/register", "POST /api/auth/login", "POST /api/auth/demo");

    @Autowired WebApplicationContext application;
    @Autowired GuardianService guardianService;
    @Autowired @Qualifier("requestMappingHandlerMapping") RequestMappingHandlerMapping mappings;

    private MockMvc mockMvc;
    private LoggedInGuardian owner;
    private LoggedInGuardian stranger;

    private record Endpoint(String method, String path) {
    }

    @BeforeEach
    void setUp() throws Exception {
        mockMvc = MockMvcBuilders.webAppContextSetup(application).apply(springSecurity()).build();
        owner = login(guardianService.getDemo().orElseThrow());
        stranger = login(guardianService.register("Stranger", "stranger@example.com", "test-password"));
    }

    @Test
    void everyEndpointNeedsALogin() throws Exception {
        List<Endpoint> endpoints = endpoints();
        assertTrue(endpoints.size() > 25, "found only " + endpoints.size());

        for (Endpoint endpoint : endpoints) {
            if (!PUBLIC.contains(endpoint.method() + " " + endpoint.path())) {
                assertEquals(401, call(endpoint, null, "{}").getStatus(), endpoint.toString());
            }
        }
    }

    @Test
    void everyEndpointWithAnIdHidesOtherFamilies() throws Exception {
        List<Endpoint> withId = endpoints().stream().filter(endpoint -> endpoint.path().contains("{")).toList();
        assertTrue(withId.size() > 17, "found only " + withId.size());
        String before = everythingStored();

        for (Endpoint endpoint : withId) {
            MockHttpServletResponse response = call(endpoint, stranger, bodyFor(endpoint));
            assertEquals(404, response.getStatus(), endpoint.toString());
            // Exactly the same answer as for something that does not exist
            Endpoint missing = new Endpoint(endpoint.method(), endpoint.path().replaceAll("\\{\\w+}", "999999"));
            assertEquals(call(missing, stranger, bodyFor(endpoint)).getContentAsString(),
                    response.getContentAsString(), endpoint.toString());
        }

        assertEquals(before, everythingStored());
    }

    // Without this, the test above would also pass with wrong ids
    @Test
    void theOwnerCanReadTheSameEndpoints() throws Exception {
        for (Endpoint endpoint : endpoints()) {
            if (endpoint.method().equals("GET")) {
                assertTrue(Set.of(200, 204).contains(call(endpoint, owner, "").getStatus()), endpoint.toString());
            }
        }
    }

    @Test
    void theListsOfAnotherFamilyAreEmpty() throws Exception {
        eventController.sos(MIA);

        for (String path : List.of("/api/children", "/api/zones", "/api/routes", "/api/events", "/api/events?childId=2",
                "/api/events/attention")) {
            assertEquals("[]", call(new Endpoint("GET", path), stranger, "").getContentAsString(), path);
            assertNotEquals("[]", call(new Endpoint("GET", path), owner, "").getContentAsString(), path);
        }
    }

    @Test
    void idsInTheBodyAreCheckedToo() throws Exception {
        Integer child = newId(call(new Endpoint("POST", "/api/children"), stranger, "{\"name\": \"Zoe\", \"age\": 7}"));
        Integer zone = newId(call(new Endpoint("POST", "/api/zones"), stranger, zoneBody()));
        call(new Endpoint("PUT", "/api/zones/" + zone + "/children/" + child), stranger, "");
        Integer second = newId(call(new Endpoint("POST", "/api/zones"), stranger, zoneBody()));
        Endpoint addRoute = new Endpoint("POST", "/api/routes");

        assertEquals(404, call(addRoute, stranger, routeBody(MIA, HOME, SCHOOL)).getStatus());
        assertEquals(404, call(addRoute, stranger, routeBody(child, HOME, zone)).getStatus());
        assertEquals(404, call(addRoute, stranger, routeBody(child, zone, SCHOOL)).getStatus());
        MockHttpServletResponse own = call(addRoute, stranger, routeBody(child, zone, second));
        assertEquals(201, own.getStatus());

        // Nor by changing a route that already exists
        assertEquals(404, call(new Endpoint("PUT", "/api/routes/" + newId(own)), stranger,
                routeBody(MIA, HOME, SCHOOL)).getStatus());
        // Nor by mixing an own zone with a child from another family
        assertEquals(404, call(new Endpoint("PUT", "/api/zones/" + zone + "/children/" + MIA), stranger, "").getStatus());

        locationService.move(child, 38.7, -9.1);
        assertEquals(404, call(new Endpoint("POST", "/api/children/" + child + "/simulation"), stranger,
                "{\"toZoneId\": 1}").getStatus());
    }

    @Test
    void otherWaysOfWritingAnIdDoNotSkipTheCheck() throws Exception {
        for (String id : List.of("0x2", "%232", "+2", "002", "2%20", "abc", "99999999999")) {
            mockMvc.perform(request(HttpMethod.GET, java.net.URI.create("/api/children/" + id)).with(as(stranger)))
                    .andExpect(result -> assertTrue(result.getResponse().getStatus() >= 400, id));
        }
    }

    private List<Endpoint> endpoints() {
        List<Endpoint> endpoints = new ArrayList<>();
        for (RequestMappingInfo info : mappings.getHandlerMethods().keySet()) {
            for (String path : info.getPatternValues()) {
                if (path.startsWith("/api")) {
                    info.getMethodsCondition().getMethods()
                            .forEach(method -> endpoints.add(new Endpoint(method.name(), path)));
                }
            }
        }
        return endpoints;
    }

    // The ids belong to the demo family: Mia, Home, the first route and Mia's first event
    private MockHttpServletResponse call(Endpoint endpoint, LoggedInGuardian guardian, String body) throws Exception {
        String path = endpoint.path().replace("{childId}", "2").replace("{zoneId}", "1")
                .replace("{routeId}", "1").replace("{eventId}", "3");
        MockHttpServletRequestBuilder request = request(HttpMethod.valueOf(endpoint.method()), path)
                .with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body);

        if (guardian != null) {
            request.with(as(guardian));
        }
        return mockMvc.perform(request).andReturn().getResponse();
    }

    private org.springframework.test.web.servlet.request.RequestPostProcessor as(LoggedInGuardian guardian) {
        return authentication(UsernamePasswordAuthenticationToken.authenticated(guardian, null, List.of()));
    }

    private LoggedInGuardian login(com.m3gan.guardian.models.Guardian guardian) {
        return new LoggedInGuardian(guardian.getId(), guardian.getFamily().getId());
    }

    // Valid bodies, so a request is never refused only because of its content
    private String bodyFor(Endpoint endpoint) {
        String path = endpoint.path();
        if (path.contains("/routes")) return routeBody(MIA, HOME, SCHOOL);
        if (path.contains("/events")) return "{\"read\": true}";
        if (path.contains("/simulation")) return "{\"toZoneId\": 1}";
        if (path.contains("/locations")) return "{\"lat\": 38.7, \"lng\": -9.1}";
        if (path.contains("/zones")) return zoneBody();
        return "{\"name\": \"Changed\", \"age\": 5}";
    }

    private String zoneBody() {
        return "{\"name\": \"Park\", \"lat\": 38.7, \"lng\": -9.1, \"radius\": 100}";
    }

    private String routeBody(int child, int from, int to) {
        return ("{\"childId\": %d, \"fromZoneId\": %d, \"toZoneId\": %d, \"expectedMinutes\": 5, \"lateAfter\": 5, "
                + "\"schedule\": [{\"days\": [\"MON\"], \"time\": \"08:00\"}]}").formatted(child, from, to);
    }

    private Integer newId(MockHttpServletResponse response) throws Exception {
        assertEquals(201, response.getStatus());
        return Integer.valueOf(response.getContentAsString().replaceAll(".*\"id\":(\\d+).*", "$1"));
    }

    private String everythingStored() {
        StringBuilder stored = new StringBuilder();
        for (String table : List.of("children", "zones", "zone_children", "routes", "route_schedules", "trips", "events")) {
            stored.append(jdbc.queryForList("SELECT t::text FROM " + table + " t ORDER BY 1", String.class));
        }
        return stored.toString();
    }
}
