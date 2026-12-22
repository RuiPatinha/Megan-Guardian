package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;

import java.util.List;

public interface ChildService {

    List<Child> list(Integer familyId);

    Child get(Integer id) throws ChildNotFoundException;

    Child add (Child child);

    void delete(Integer id) throws ChildNotFoundException;

    Child update(Integer id, Child child) throws ChildNotFoundException;
}