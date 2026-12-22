package com.m3gan.guardian.repositories;

import com.m3gan.guardian.models.Zone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ZoneRepository extends JpaRepository<Zone, Integer> {

    List<Zone> findByFamilyIdOrderById(Integer familyId);

    boolean existsByIdAndFamilyId(Integer id, Integer familyId);

    boolean existsByFamilyId(Integer familyId);

    // The database also deletes everything that belongs to them
    @Modifying
    @Query("delete from Zone x where x.familyId = :familyId")
    void deleteByFamily(Integer familyId);

    @Query("select z from Zone z where :childId member of z.childIds order by z.id")
    List<Zone> findByChild(Integer childId);
}
