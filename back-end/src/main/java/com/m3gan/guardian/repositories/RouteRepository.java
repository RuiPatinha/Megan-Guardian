package com.m3gan.guardian.repositories;

import com.m3gan.guardian.models.Route;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RouteRepository extends JpaRepository<Route, Integer> {

    List<Route> findAllByOrderById();

    List<Route> findByChildIdOrderById(Integer childId);
}
