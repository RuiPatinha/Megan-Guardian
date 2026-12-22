package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.DemoAccountException;
import com.m3gan.guardian.exceptions.EmailAlreadyUsedException;
import com.m3gan.guardian.exceptions.InvalidLoginException;
import com.m3gan.guardian.models.Family;
import com.m3gan.guardian.models.Guardian;
import com.m3gan.guardian.repositories.FamilyRepository;
import com.m3gan.guardian.repositories.GuardianRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

@Service
public class GuardianServiceImpl implements GuardianService {

    private final GuardianRepository guardianRepository;
    private final FamilyRepository familyRepository;
    private final PasswordEncoder passwordEncoder;
    private final String unusedHash;

    public GuardianServiceImpl(GuardianRepository guardianRepository, FamilyRepository familyRepository,
                               PasswordEncoder passwordEncoder) {
        this.guardianRepository = guardianRepository;
        this.familyRepository = familyRepository;
        this.passwordEncoder = passwordEncoder;
        this.unusedHash = passwordEncoder.encode("no account has this password");
    }

    @Override
    @Transactional
    public Guardian register(String name, String email, String password) throws EmailAlreadyUsedException {
        if (guardianRepository.findByEmail(normalize(email)).isPresent()) {
            throw new EmailAlreadyUsedException();
        }

        Guardian guardian = new Guardian();
        guardian.setFamily(familyRepository.save(new Family()));
        guardian.setName(name.trim());
        guardian.setEmail(normalize(email));
        guardian.setPasswordHash(passwordEncoder.encode(password));
        return guardianRepository.save(guardian);
    }

    @Override
    @Transactional(readOnly = true)
    public Guardian login(String email, String password) throws InvalidLoginException {
        Guardian guardian = guardianRepository.findByEmail(normalize(email)).orElse(null);
        boolean hasPassword = guardian != null && guardian.getPasswordHash() != null;

        // Always compares a password, so the response time does not reveal which emails exist
        boolean matches = passwordEncoder.matches(password, hasPassword ? guardian.getPasswordHash() : unusedHash);

        if (!hasPassword || !matches) {
            throw new InvalidLoginException();
        }
        return guardian;
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Guardian> getDemo() {
        return guardianRepository.findByFamilyDemoTrue();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Guardian> get(Integer id) {
        return guardianRepository.findById(id);
    }

    @Override
    @Transactional
    public Guardian updateProfile(Integer id, String name, String email)
            throws EmailAlreadyUsedException, DemoAccountException {

        Guardian guardian = guardianRepository.findById(id).orElseThrow();

        if (guardian.getFamily().isDemo()) {
            throw new DemoAccountException();
        }

        Optional<Guardian> sameEmail = guardianRepository.findByEmail(normalize(email));
        if (sameEmail.isPresent() && !sameEmail.get().getId().equals(id)) {
            throw new EmailAlreadyUsedException();
        }

        guardian.setName(name.trim());
        guardian.setEmail(normalize(email));
        return guardian;
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
