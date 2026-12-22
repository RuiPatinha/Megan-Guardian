package com.m3gan.guardian.repositories;

import com.m3gan.guardian.models.Family;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FamilyRepository extends JpaRepository<Family, Integer> {

    Optional<Family> findByDemoTrue();
}
