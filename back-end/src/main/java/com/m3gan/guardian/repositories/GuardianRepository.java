package com.m3gan.guardian.repositories;

import com.m3gan.guardian.models.Guardian;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface GuardianRepository extends JpaRepository<Guardian, Integer> {

    Optional<Guardian> findByEmail(String email);

    Optional<Guardian> findByFamilyDemoTrue();
}
