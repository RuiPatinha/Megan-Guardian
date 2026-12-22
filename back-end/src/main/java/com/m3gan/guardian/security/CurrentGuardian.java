package com.m3gan.guardian.security;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** The guardian who sent the current request. Only for requests: scheduled tasks have none. */
@Component
public class CurrentGuardian {

    public Integer id() {
        return get().id();
    }

    public Integer familyId() {
        return get().familyId();
    }

    private LoggedInGuardian get() {
        return (LoggedInGuardian) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }
}
