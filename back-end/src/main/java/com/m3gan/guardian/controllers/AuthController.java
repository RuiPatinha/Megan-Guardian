package com.m3gan.guardian.controllers;

import com.m3gan.guardian.dtos.LoginDto;
import com.m3gan.guardian.dtos.ProfileDto;
import com.m3gan.guardian.dtos.RegisterDto;
import com.m3gan.guardian.exceptions.DemoAccountException;
import com.m3gan.guardian.exceptions.EmailAlreadyUsedException;
import com.m3gan.guardian.exceptions.InvalidLoginException;
import com.m3gan.guardian.models.Guardian;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.security.LoggedInGuardian;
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
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Accounts and login. The logout (POST /api/auth/logout) is in SecurityConfig. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final GuardianService guardianService;
    private final CurrentGuardian currentGuardian;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(GuardianService guardianService, CurrentGuardian currentGuardian,
                          SecurityContextRepository securityContextRepository) {
        this.guardianService = guardianService;
        this.currentGuardian = currentGuardian;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<ProfileDto> register(@Valid @RequestBody RegisterDto dto, BindingResult bindingResult,
                                               HttpServletRequest request, HttpServletResponse response) {
        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            Guardian guardian = guardianService.register(dto.name(), dto.email(), dto.password());
            startSession(guardian, request, response);
            return new ResponseEntity<>(toDto(guardian), HttpStatus.CREATED);

        } catch (EmailAlreadyUsedException | DataIntegrityViolationException e) {
            // The database refuses the second of two equal emails sent at the same time
            return new ResponseEntity<>(HttpStatus.CONFLICT);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ProfileDto> login(@Valid @RequestBody LoginDto dto, BindingResult bindingResult,
                                            HttpServletRequest request, HttpServletResponse response) {
        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            Guardian guardian = guardianService.login(dto.email(), dto.password());
            startSession(guardian, request, response);
            return new ResponseEntity<>(toDto(guardian), HttpStatus.OK);

        } catch (InvalidLoginException e) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }
    }

    @PostMapping("/demo")
    public ResponseEntity<ProfileDto> demo(HttpServletRequest request, HttpServletResponse response) {
        return guardianService.getDemo()
                .map(guardian -> {
                    startSession(guardian, request, response);
                    return new ResponseEntity<>(toDto(guardian), HttpStatus.OK);
                })
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/me")
    public ResponseEntity<ProfileDto> me() {
        return guardianService.get(currentGuardian.id())
                .map(guardian -> new ResponseEntity<>(toDto(guardian), HttpStatus.OK))
                .orElse(new ResponseEntity<>(HttpStatus.UNAUTHORIZED));
    }

    @PutMapping("/me")
    public ResponseEntity<ProfileDto> updateProfile(@Valid @RequestBody ProfileDto dto, BindingResult bindingResult) {
        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            Guardian guardian = guardianService.updateProfile(currentGuardian.id(), dto.name(), dto.email());
            return new ResponseEntity<>(toDto(guardian), HttpStatus.OK);

        } catch (DemoAccountException e) {
            return new ResponseEntity<>(HttpStatus.FORBIDDEN);
        } catch (EmailAlreadyUsedException | DataIntegrityViolationException e) {
            return new ResponseEntity<>(HttpStatus.CONFLICT);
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
