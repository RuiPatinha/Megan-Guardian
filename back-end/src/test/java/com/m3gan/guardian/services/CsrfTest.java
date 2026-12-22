package com.m3gan.guardian.services;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/**
 * Uses the real token. It needs a clean context, because csrf() in the other tests
 * replaces the token storage of the whole application.
 */
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_CLASS)
class CsrfTest extends ServiceTestBase {

    @Autowired WebApplicationContext application;

    @Test
    void changesNeedTheCsrfTokenFromTheCookie() throws Exception {
        MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(application).apply(springSecurity()).build();

        MvcResult first = mockMvc.perform(get("/api/auth/me")).andReturn();
        assertEquals(401, first.getResponse().getStatus());
        Cookie token = first.getResponse().getCookie("XSRF-TOKEN");
        assertNotNull(token, "the first answer already brings the token");

        MockHttpSession session = (MockHttpSession) mockMvc.perform(post("/api/auth/demo")
                .cookie(token).header("X-XSRF-TOKEN", token.getValue())).andReturn().getRequest().getSession(false);

        int without = mockMvc.perform(post("/api/children/2/sos").session(session))
                .andReturn().getResponse().getStatus();
        int with = mockMvc.perform(post("/api/children/2/sos").session(session)
                .cookie(token).header("X-XSRF-TOKEN", token.getValue())).andReturn().getResponse().getStatus();

        assertEquals(403, without);
        assertEquals(201, with);
    }
}
