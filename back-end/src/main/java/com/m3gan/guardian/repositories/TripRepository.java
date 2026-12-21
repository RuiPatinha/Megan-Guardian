package com.m3gan.guardian.repositories;

import com.m3gan.guardian.models.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface TripRepository extends JpaRepository<Trip, Integer> {

    @Query("select t from Trip t where t.childId = :childId and t.arrivedAt is null")
    Optional<Trip> findActive(Integer childId);

    @Query("select t.childId from Trip t where t.arrivedAt is null order by t.childId")
    List<Integer> findChildrenWithActiveTrip();

    List<Trip> findByChildIdAndArrivedAtIsNotNullOrderByArrivedAtDesc(Integer childId);
}
