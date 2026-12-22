package com.m3gan.guardian.services;

import com.m3gan.guardian.security.LoggedInGuardian;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.result.MockMvcResultMatchers;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

/** The format of the errors, and the site served next to the API. */
class ErrorAndSiteTest extends ServiceTestBase {

    @Autowired WebApplicationContext application;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(application).apply(springSecurity()).build();
    }

    @Test
    void errorsSayWhatIsWrong() throws Exception {
        expect(get("/api/children/99"), "", 404, "Child not found");
        expect(put("/api/children/2"), "{\"name\": \"M\", \"age\": 18}", 400,
                "Age must be at most 17. Name must have between 2 and 64 characters");
        expect(post("/api/children"), "{\"id\": 5, \"name\": \"Zoe\", \"age\": 7}", 400, "The id is chosen by the server");
        expect(post("/api/children"), "not json", 400, "The request is not valid");
        expect(get("/api/events?limit=101"), "", 400, "Limit must be between 1 and 100");
        expect(get("/api/events?limit=x"), "", 400, "The request is not valid");
        expect(post("/api/children/1/simulation"), "{\"toZoneId\": 5}", 400, "The zone is not assigned to this child");
        expect(get("/api/nothing"), "", 404, "Not Found");
        expect(post("/api/events"), "", 405, "Method Not Allowed");
    }

    @Test
    void theSiteOpensOnAnyPageWithoutALogin() throws Exception {
        for (String page : List.of("/login", "/children/2", "/index.html")) {
            mockMvc.perform(get(page)).andExpect(MockMvcResultMatchers.status().isOk())
                    .andExpect(content().string(containsString("<div id=\"app\">")));
        }
        mockMvc.perform(get("/index.js")).andExpect(MockMvcResultMatchers.status().isOk());
    }

    @Test
    void onlyTheFilesOfTheSiteAreServed() throws Exception {
        mockMvc.perform(get("/missing.js")).andExpect(MockMvcResultMatchers.status().isNotFound());
        mockMvc.perform(get("/../../docker-compose.yml")).andExpect(MockMvcResultMatchers.status().is4xxClientError());
        mockMvc.perform(get("/api/nothing")).andExpect(MockMvcResultMatchers.status().isUnauthorized());
    }

    private void expect(MockHttpServletRequestBuilder request, String body, int status, String message) throws Exception {
        LoggedInGuardian demo = new LoggedInGuardian(1, DEMO_FAMILY);
        mockMvc.perform(request.with(csrf())
                        .with(authentication(UsernamePasswordAuthenticationToken.authenticated(demo, null, List.of())))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(MockMvcResultMatchers.status().is(status))
                .andExpect(jsonPath("$.status").value(status))
                .andExpect(jsonPath("$.message").value(message));
    }
}
