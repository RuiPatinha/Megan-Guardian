package com.m3gan.guardian.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

class LoginTest extends ServiceTestBase {

    private static final String ANA = "{\"name\": \"Ana\", \"email\": \"Ana@Example.com\", \"password\": \"test-password\"}";

    @Autowired WebApplicationContext application;

    private static int lastAddress;

    private MockMvc mockMvc;
    private String address;

    @BeforeEach
    void setUp() {
        // A new address for every test, so the attempts of one do not count in the next
        address = "10.0.0." + ++lastAddress;
        mockMvc = MockMvcBuilders.webAppContextSetup(application).apply(springSecurity()).build();
    }

    @Test
    void registeringLogsInWithAnEmptyFamily() throws Exception {
        MockHttpSession session = session(send(post("/api/auth/register"), ANA, 201));

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(jsonPath("$.name").value("Ana"))
                .andExpect(jsonPath("$.email").value("ana@example.com"))
                .andExpect(jsonPath("$.demo").value(false))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
        mockMvc.perform(get("/api/children").session(session)).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void thePasswordIsStoredAsAHash() throws Exception {
        send(post("/api/auth/register"), ANA, 201);

        String stored = jdbc.queryForObject(
                "SELECT password_hash FROM guardians WHERE email = 'ana@example.com'", String.class);
        assertTrue(stored.startsWith("$2"));
        assertFalse(stored.contains("test-password"));
    }

    @Test
    void theSameEmailCannotRegisterTwice() throws Exception {
        send(post("/api/auth/register"), ANA, 201);
        send(post("/api/auth/register"), ANA.replace("Ana@Example.com", " ana@example.com"), 400);
        send(post("/api/auth/register"), ANA.replace("Ana@Example.com", "ANA@example.com"), 409);
    }

    @Test
    void invalidRegistrationsAreRejected() throws Exception {
        send(post("/api/auth/register"), ANA.replace("test-password", "short"), 400);
        send(post("/api/auth/register"), ANA.replace("Ana@Example.com", "not an email"), 400);
        // 40 letters, but 80 bytes
        send(post("/api/auth/register"), ANA.replace("test-password", "é".repeat(40)), 400);
    }

    @Test
    void loginNeedsTheRightPassword() throws Exception {
        send(post("/api/auth/register"), ANA, 201);

        send(post("/api/auth/login"), "{\"email\": \"ANA@example.com\", \"password\": \"test-password\"}", 200);
        send(post("/api/auth/login"), "{\"email\": \"ana@example.com\", \"password\": \"wrong-password\"}", 401);
        send(post("/api/auth/login"), "{\"email\": \"nobody@example.com\", \"password\": \"test-password\"}", 401);
        // The demo account has no password, so nobody can guess it
        send(post("/api/auth/login"), "{\"email\": \"demo@example.com\", \"password\": \"null\"}", 401);
    }

    @Test
    void tooManyWrongPasswordsHaveToWait() throws Exception {
        send(post("/api/auth/register"), ANA, 201);
        String wrong = "{\"email\": \"ana@example.com\", \"password\": \"wrong-password\"}";
        String right = wrong.replace("wrong-password", "test-password");

        for (int i = 0; i < 5; i++) {
            send(post("/api/auth/login"), wrong, 401);
        }

        // Even the right password waits, or the answer would tell that it is right
        MvcResult blocked = send(post("/api/auth/login"), right, 429);
        assertEquals("{\"status\":429,\"message\":\"Too many attempts. Try again in 15 minutes\"}",
                blocked.getResponse().getContentAsString());
        assertNotNull(blocked.getResponse().getHeader("Retry-After"));

        // The owner can still log in from another place
        address = "10.0.1.1";
        send(post("/api/auth/login"), right, 200);
    }

    @Test
    void loginChangesTheSessionId() throws Exception {
        MockHttpSession before = new MockHttpSession();
        String idBefore = before.getId();

        send(post("/api/auth/demo").session(before), "", 200);

        assertNotEquals(idBefore, before.getId());
    }

    @Test
    void theDemoShowsTheSampleFamilyAndItsProfileCannotChange() throws Exception {
        MockHttpSession session = session(send(post("/api/auth/demo"), "", 200));

        mockMvc.perform(get("/api/children").session(session))
                .andExpect(jsonPath("$[0].name").value("Leo"))
                .andExpect(jsonPath("$[1].name").value("Mia"));
        send(put("/api/auth/me").session(session), "{\"name\": \"Someone\", \"email\": \"me@example.com\"}", 403);
    }

    @Test
    void theProfileCanChangeButNotToAnotherAccountsEmail() throws Exception {
        MockHttpSession session = session(send(post("/api/auth/register"), ANA, 201));
        send(post("/api/auth/register"), ANA.replace("Ana@", "Rita@"), 201);

        send(put("/api/auth/me").session(session), "{\"name\": \"Ana Silva\", \"email\": \"new@example.com\"}", 200);
        send(put("/api/auth/me").session(session), "{\"name\": \"Ana Silva\", \"email\": \"rita@example.com\"}", 409);

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(jsonPath("$.name").value("Ana Silva"))
                .andExpect(jsonPath("$.email").value("new@example.com"));
    }

    @Test
    void logoutEndsTheSession() throws Exception {
        MockHttpSession session = session(send(post("/api/auth/demo"), "", 200));

        send(post("/api/auth/logout").session(session), "", 204);

        assertTrue(session.isInvalid());
    }

    @Test
    void onlyTheFrontendCanCallTheApiFromABrowser() throws Exception {
        mockMvc.perform(preflight("http://127.0.0.1:5500"))
                .andExpect(header().string("Access-Control-Allow-Origin", "http://127.0.0.1:5500"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
        assertEquals(403, mockMvc.perform(preflight("https://other.example")).andReturn().getResponse().getStatus());
    }

    private MockHttpServletRequestBuilder preflight(String origin) {
        return options("/api/children/1").header("Origin", origin)
                .header("Access-Control-Request-Method", "PUT")
                .header("Access-Control-Request-Headers", "content-type,x-xsrf-token");
    }

    private MvcResult send(MockHttpServletRequestBuilder request, String json, int expectedStatus) throws Exception {
        MvcResult result = mockMvc.perform(request.with(csrf()).with(this::fromAddress)
                .contentType(MediaType.APPLICATION_JSON).content(json)).andReturn();
        assertEquals(expectedStatus, result.getResponse().getStatus());
        return result;
    }

    private MockHttpServletRequest fromAddress(MockHttpServletRequest request) {
        request.setRemoteAddr(address);
        return request;
    }

    private MockHttpSession session(MvcResult result) {
        return (MockHttpSession) result.getRequest().getSession(false);
    }
}
