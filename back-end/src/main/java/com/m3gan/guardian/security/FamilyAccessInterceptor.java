package com.m3gan.guardian.security;

import com.m3gan.guardian.exceptions.ApiException;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.exceptions.EventNotFoundException;
import com.m3gan.guardian.exceptions.RouteNotFoundException;
import com.m3gan.guardian.exceptions.ZoneNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

import java.util.Map;
import java.util.function.Predicate;

/**
 * Checks every id in the path before the controller runs. Something from another family
 * gives 404, the same as something that does not exist.
 * Ids in the request body are not seen here: the controllers check those.
 */
@Component
public class FamilyAccessInterceptor implements HandlerInterceptor {

    private final FamilyAccess familyAccess;

    public FamilyAccessInterceptor(FamilyAccess familyAccess) {
        this.familyAccess = familyAccess;
    }

    @Override
    @SuppressWarnings("unchecked")
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        Map<String, String> pathIds = (Map<String, String>) request.getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);

        if (pathIds != null) {
            pathIds.forEach(this::check);
        }
        return true;
    }

    private void check(String name, String value) {
        switch (name) {
            case "childId" -> check(value, familyAccess::ownsChild, new ChildNotFoundException());
            case "zoneId" -> check(value, familyAccess::ownsZone, new ZoneNotFoundException());
            case "routeId" -> check(value, familyAccess::ownsRoute, new RouteNotFoundException());
            case "eventId" -> check(value, familyAccess::ownsEvent, new EventNotFoundException());
            // A new kind of id is refused until someone decides here who can use it
            default -> throw new IllegalStateException("No family check for the path variable " + name);
        }
    }

    private void check(String value, Predicate<Integer> isOwned, ApiException notFound) {
        Integer id;
        try {
            id = Integer.valueOf(value);
        } catch (NumberFormatException e) {
            // Refused here, because Spring also understands other formats, such as 0x1
            throw notFound;
        }
        if (!isOwned.test(id)) {
            throw notFound;
        }
    }
}
