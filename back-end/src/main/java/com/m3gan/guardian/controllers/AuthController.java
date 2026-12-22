package com.m3gan.guardian.controllers;

import com.m3gan.guardian.dtos.LoginDto;
import com.m3gan.guardian.dtos.ProfileDto;
import com.m3gan.guardian.dtos.RegisterDto;
import com.m3gan.guardian.exceptions.EmailAlreadyUsedException;
import com.m3gan.guardian.models.Guardian;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.security.LoggedInGuardian;
import com.m3gan.guardian.security.LoginLimiter;
import com.m3gan.guardian.services.GuardianService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Accounts and login. The logout (POST /api/auth/logout) is in SecurityConfig. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final GuardianService guardianService;
    private final CurrentGuardian currentGuardian;
    private final SecurityContextRepository securityContextRepository;
    private final LoginLimiter loginLimiter;

    public AuthController(GuardianService guardianService, CurrentGuardian currentGuardian,
                          SecurityContextRepository securityContextRepository, LoginLimiter loginLimiter) {
        this.guardianService = guardianService;
        this.currentGuardian = currentGuardian;
        this.securityContextRepository = securityContextRepository;
        this.loginLimiter = loginLimiter;
    }

    @PostMapping("/register")
    public ResponseEntity<ProfileDto> register(@Valid @RequestBody RegisterDto dto,
                                               HttpServletRequest request, HttpServletResponse response) {
        loginLimiter.startRegistration(request.getRemoteAddr());

        try {
            Guardian guardian = guardianService.register(dto.name(), dto.email(), dto.password());
            startSession(guardian, request, response);
            return new ResponseEntity<>(toDto(guardian), HttpStatus.CREATED);

        } catch (DataIntegrityViolationException e) {
            // The database refuses the second of two equal emails sent at the same time
            throw new EmailAlreadyUsedException();
        }
    }

    @PostMapping("/login")
    public ProfileDto login(@Valid @RequestBody LoginDto dto,
                            HttpServletRequest request, HttpServletResponse response) {
        loginLimiter.startLogin(dto.email(), request.getRemoteAddr());
        Guardian guardian = guardianService.login(dto.email(), dto.password());
        loginLimiter.loginWorked(dto.email(), request.getRemoteAddr());

        startSession(guardian, request, response);
        return toDto(guardian);
    }

    @PostMapping("/demo")
    public ProfileDto demo(HttpServletRequest request, HttpServletResponse response) {
        Guardian guardian = guardianService.getDemo().orElseThrow();
        startSession(guardian, request, response);
        return toDto(guardian);
    }

    @GetMapping("/me")
    public ResponseEntity<ProfileDto> me() {
        return guardianService.get(currentGuardian.id())
                .map(guardian -> ResponseEntity.ok(toDto(guardian)))
                .orElse(new ResponseEntity<>(HttpStatus.UNAUTHORIZED));
    }

    @PutMapping("/me")
    public ProfileDto updateProfile(@Valid @RequestBody ProfileDto dto) {
        try {
            return toDto(guardianService.updateProfile(currentGuardian.id(), dto.name(), dto.email()));
        } catch (DataIntegrityViolationException e) {
            throw new EmailAlreadyUsedException();
        }
    }

    private void startSession(Guardian guardian, HttpServletRequest request, HttpServletResponse response) {
        // A new session id on every login, so an id known before it is useless
        request.getSession();
        request.changeSessionId();

        LoggedInGuardian principal = new LoggedInGuardian(guardian.getId(), guardian.getFamily().getId());
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(principal, null, List.of()));
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);
    }

    private ProfileDto toDto(Guardian guardian) {
        return new ProfileDto(guardian.getName(), guardian.getEmail(), guardian.getFamily().isDemo());
    }
}
