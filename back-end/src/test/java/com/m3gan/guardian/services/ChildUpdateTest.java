package com.m3gan.guardian.services;

import com.m3gan.guardian.converters.ChildDtoToChild;
import com.m3gan.guardian.converters.ChildToChildDto;
import com.m3gan.guardian.controllers.ChildController;
import com.m3gan.guardian.controllers.ErrorHandler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.result.MockMvcResultMatchers;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

// Goes through the controller, because the missing age only shows up when the JSON is read
class ChildUpdateTest extends ServiceTestBase {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(
                new ChildController(childService, new ChildToChildDto(), new ChildDtoToChild(), null))
                .setControllerAdvice(new ErrorHandler()).build();
    }

    @Test
    void updatingWithoutAnAgeKeepsTheOldOne() throws Exception {
        update("{\"name\": \"Mia Rose\"}", 200);

        assertEquals("Mia Rose", childService.get(MIA).getName());
        assertEquals(8, childService.get(MIA).getAge());
    }

    @Test
    void updatingWithAnAgeChangesItEvenToZero() throws Exception {
        update("{\"name\": \"Mia\", \"age\": 9}", 200);
        assertEquals(9, childService.get(MIA).getAge());

        update("{\"name\": \"Mia\", \"age\": 0}", 200);
        assertEquals(0, childService.get(MIA).getAge());
    }

    @Test
    void anInvalidAgeIsRejected() throws Exception {
        update("{\"name\": \"Mia\", \"age\": 18}", 400);

        assertEquals(8, childService.get(MIA).getAge());
    }

    private void update(String json, int expectedStatus) throws Exception {
        mockMvc.perform(put("/api/children/" + MIA).contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(MockMvcResultMatchers.status().is(expectedStatus));
    }
}
