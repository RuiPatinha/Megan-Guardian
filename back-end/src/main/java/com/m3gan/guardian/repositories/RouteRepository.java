package com.m3gan.guardian.repositories;

import com.m3gan.guardian.models.Route;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface RouteRepository extends JpaRepository<Route, Integer> {

    @Query("select r from Route r where r.childId in (select c.id from Child c where c.familyId = :familyId) order by r.id")
    List<Route> findByFamily(Integer familyId);

    List<Route> findByChildIdOrderById(Integer childId);
}
