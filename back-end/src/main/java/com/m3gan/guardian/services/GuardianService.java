package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.DemoAccountException;
import com.m3gan.guardian.exceptions.EmailAlreadyUsedException;
import com.m3gan.guardian.exceptions.InvalidLoginException;
import com.m3gan.guardian.models.Guardian;

import java.util.Optional;

public interface GuardianService {

    /** Creates the account with a new, empty family. */
    Guardian register(String name, String email, String password) throws EmailAlreadyUsedException;

    Guardian login(String email, String password) throws InvalidLoginException;

    Optional<Guardian> getDemo();

    Optional<Guardian> get(Integer id);

    Guardian updateProfile(Integer id, String name, String email)
            throws EmailAlreadyUsedException, DemoAccountException;
}
