package com.m3gan.guardian.repositories;

import com.m3gan.guardian.models.Child;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ChildRepository extends JpaRepository<Child, Integer> {

    List<Child> findByFamilyIdOrderById(Integer familyId);

    boolean existsByIdAndFamilyId(Integer id, Integer familyId);

    boolean existsByFamilyId(Integer familyId);

    // The database also deletes everything that belongs to them
    @Modifying
    @Query("delete from Child x where x.familyId = :familyId")
    void deleteByFamily(Integer familyId);

    /**
     * Reads the child and makes other changes to the same child wait until this transaction ends.
     * A simulation step and an SOS can happen at the same time, and neither may undo the other.
     * Call it before anything else reads the child in the transaction.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Child c where c.id = :id")
    Optional<Child> findForUpdate(Integer id);
}
