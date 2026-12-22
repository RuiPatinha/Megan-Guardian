package com.m3gan.guardian.security;

import java.io.Serializable;

/** What the session remembers about who is logged in. */
public record LoggedInGuardian(Integer id, Integer familyId) implements Serializable {
}
