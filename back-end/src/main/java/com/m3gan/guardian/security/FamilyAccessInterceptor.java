package com.m3gan.guardian.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

import java.util.Map;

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

        if (pathIds == null || pathIds.entrySet().stream().allMatch(id -> isOwned(id.getKey(), id.getValue()))) {
            return true;
        }
        response.setStatus(HttpServletResponse.SC_NOT_FOUND);
        return false;
    }

    private boolean isOwned(String name, String value) {
        Integer id;
        try {
            id = Integer.valueOf(value);
        } catch (NumberFormatException e) {
            // Refused here, because Spring also understands other formats, such as 0x1
            return false;
        }

        return switch (name) {
            case "childId" -> familyAccess.ownsChild(id);
            case "zoneId" -> familyAccess.ownsZone(id);
            case "routeId" -> familyAccess.ownsRoute(id);
            case "eventId" -> familyAccess.ownsEvent(id);
            // A new kind of id is refused until someone decides here who can use it
            default -> throw new IllegalStateException("No family check for the path variable " + name);
        };
    }
}
